import React, { useState, useEffect } from 'react';
import { 
  BOOK_PRICE, 
  SHIPPING_COST, 
  FREE_SHIPPING_THRESHOLD, 
  FREE_SHIPPING_CITY, 
  AUTHOR_WHATSAPP,
  PAYMENT_QR_URL
} from '../constants';
import { OrderData, PriceSummary } from '../types';
import { saveOrderToFirestore, getUserId } from '../services/firebaseService';

const OrderForm: React.FC = () => {
  // Form State
  const [quantitySelection, setQuantitySelection] = useState<string>('1');
  const [customQuantity, setCustomQuantity] = useState<number>(11);
  const [fullName, setFullName] = useState('');
  const [contactNumber, setContactNumber] = useState('');
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('');
  const [pincode, setPincode] = useState('');
  
  // UI State
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [priceSummary, setPriceSummary] = useState<PriceSummary>({
    quantity: 1,
    basePricePerBook: BOOK_PRICE,
    subtotal: BOOK_PRICE,
    shippingCost: SHIPPING_COST,
    total: BOOK_PRICE + SHIPPING_COST,
    shippingDetail: 'Standard Shipping',
    isFreeShipping: false
  });

  // Calculate prices whenever dependencies change
  useEffect(() => {
    let qty = quantitySelection === 'more' ? customQuantity : parseInt(quantitySelection, 10);
    if (isNaN(qty) || qty < 1) qty = 1;

    const subtotal = qty * BOOK_PRICE;
    const isKolhapur = city.trim().toUpperCase() === FREE_SHIPPING_CITY;
    const isBulk = qty >= FREE_SHIPPING_THRESHOLD;
    const isFreeShipping = isKolhapur || isBulk;
    
    const shippingCost = isFreeShipping ? 0 : SHIPPING_COST;
    const total = subtotal + shippingCost;
    
    let shippingDetail = `₹${SHIPPING_COST}`;
    if (isKolhapur) shippingDetail = `FREE (${FREE_SHIPPING_CITY})`;
    else if (isBulk) shippingDetail = `FREE (3+ Books)`;

    setPriceSummary({
      quantity: qty,
      basePricePerBook: BOOK_PRICE,
      subtotal,
      shippingCost,
      total,
      shippingDetail,
      isFreeShipping
    });
  }, [quantitySelection, customQuantity, city]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    const order: OrderData = {
      book: "Letters I Never Sent (Paperback)",
      quantity: priceSummary.quantity,
      customer: {
        fullName,
        contactNumber
      },
      shipping: {
        address,
        city,
        pincode
      },
      priceSummary,
      timestamp: new Date().toISOString(),
      status: 'PENDING_CONFIRMATION'
    };

    // 1. Save to DB (Fire-and-forget logic for UX speed, or await if critical)
    const saved = await saveOrderToFirestore(order);

    // 2. Construct WhatsApp Message
    const message = `*New Book Order - Letters I Never Sent*
--------------------------------
*Status:* ${saved ? 'Order Logged ✅' : 'Order Logged (Offline Mode) ⚠️'}
*Order ID:* ${getUserId().substring(0, 6)}...

*Customer Details:*
Name: ${fullName}
Phone: ${contactNumber}

*Delivery Address:*
${address}
City: ${city}
Pin: ${pincode}

*Order Summary:*
Qty: ${priceSummary.quantity}
Subtotal: ₹${priceSummary.subtotal}
Shipping: ${priceSummary.shippingDetail}
*TOTAL TO PAY: ₹${priceSummary.total}*

*Payment Action:*
I have scanned the QR code to pay.
PLEASE SEE ATTACHED SCREENSHOT 📎
--------------------------------
Please confirm receipt and dispatch.`;

    const whatsappUrl = `https://wa.me/${AUTHOR_WHATSAPP}?text=${encodeURIComponent(message)}`;
    
    // 3. Redirect
    window.open(whatsappUrl, '_blank');
    setIsSubmitting(false);
    
    // Optional: Reset form
    // setFullName(''); ...
  };

  return (
    <main className="max-w-4xl mx-auto px-4 pb-20 w-full">
      <div className="bg-slate-800 rounded-2xl shadow-2xl border-t-4 border-celestial-accent p-6 md:p-10">
        
        <div className="text-center mb-10 pb-6 border-b border-slate-700">
          <p className="text-3xl font-serif font-bold text-celestial-accent mb-3">Paperback Edition — ₹{BOOK_PRICE}</p>
          <p className="text-slate-300 font-light italic text-lg leading-relaxed max-w-2xl mx-auto">
            "Dive into a love story where every moment counts and every letter finally finds its home."
          </p>
          <div className="mt-4 flex flex-col md:flex-row justify-center gap-2 md:gap-8 text-sm font-medium text-emerald-400">
             <span className="flex items-center justify-center gap-1">
               <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>
               Free Shipping in {FREE_SHIPPING_CITY}
             </span>
             <span className="flex items-center justify-center gap-1">
               <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>
               Free Shipping on 3+ Books
             </span>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-6">
          
          {/* Quantity Section */}
          <div className="md:col-span-2 space-y-2">
            <label className="block text-celestial-glow font-bold mb-1">Quantity</label>
            <select 
              value={quantitySelection}
              onChange={(e) => setQuantitySelection(e.target.value)}
              className="w-full bg-slate-700 border border-slate-600 rounded-xl px-4 py-3 text-white focus:ring-2 focus:ring-celestial-accent focus:border-transparent outline-none transition-all"
            >
              {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(n => (
                <option key={n} value={n}>{n} Book{n > 1 ? 's' : ''} {n >= 3 ? '(Free Shipping!)' : ''}</option>
              ))}
              <option value="more">10+ (Bulk Order)</option>
            </select>
            
            {quantitySelection === 'more' && (
              <input
                type="number"
                min="11"
                value={customQuantity}
                onChange={(e) => setCustomQuantity(parseInt(e.target.value))}
                className="mt-2 w-full bg-slate-700 border border-slate-600 rounded-xl px-4 py-3 text-white focus:ring-2 focus:ring-celestial-accent outline-none"
                placeholder="Enter quantity"
              />
            )}
          </div>

          {/* Personal Info */}
          <div>
            <label className="block text-slate-300 text-sm font-bold mb-1">Full Name</label>
            <input 
              required
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="w-full bg-slate-700 border border-slate-600 rounded-xl px-4 py-3 text-white focus:ring-2 focus:ring-celestial-accent outline-none"
            />
          </div>
          <div>
            <label className="block text-slate-300 text-sm font-bold mb-1">WhatsApp Number</label>
            <input 
              required
              type="tel"
              value={contactNumber}
              onChange={(e) => setContactNumber(e.target.value)}
              className="w-full bg-slate-700 border border-slate-600 rounded-xl px-4 py-3 text-white focus:ring-2 focus:ring-celestial-accent outline-none"
            />
          </div>

          {/* Address */}
          <div className="md:col-span-2">
            <label className="block text-slate-300 text-sm font-bold mb-1">Delivery Address</label>
            <textarea 
              required
              rows={2}
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              className="w-full bg-slate-700 border border-slate-600 rounded-xl px-4 py-3 text-white focus:ring-2 focus:ring-celestial-accent outline-none resize-none"
            ></textarea>
          </div>
          
          <div>
            <label className="block text-slate-300 text-sm font-bold mb-1">City</label>
            <input 
              required
              type="text"
              value={city}
              onChange={(e) => setCity(e.target.value)}
              placeholder="e.g. Pune, Kolhapur"
              className="w-full bg-slate-700 border border-slate-600 rounded-xl px-4 py-3 text-white focus:ring-2 focus:ring-celestial-accent outline-none"
            />
          </div>
          <div>
            <label className="block text-slate-300 text-sm font-bold mb-1">Pincode</label>
            <input 
              required
              type="text"
              value={pincode}
              onChange={(e) => setPincode(e.target.value)}
              className="w-full bg-slate-700 border border-slate-600 rounded-xl px-4 py-3 text-white focus:ring-2 focus:ring-celestial-accent outline-none"
            />
          </div>

          {/* Total Calculation */}
          <div className="md:col-span-2 bg-slate-900/50 rounded-xl p-6 mt-4 border border-slate-700">
            <div className="flex justify-between items-center mb-2 text-slate-300">
              <span>Subtotal ({priceSummary.quantity} x ₹{BOOK_PRICE})</span>
              <span>₹{priceSummary.subtotal}</span>
            </div>
            <div className="flex justify-between items-center mb-4 text-slate-300">
              <span>Shipping</span>
              <span className={priceSummary.isFreeShipping ? "text-emerald-400 font-bold" : ""}>
                {priceSummary.isFreeShipping ? "FREE" : `₹${priceSummary.shippingCost}`}
              </span>
            </div>
            <div className="border-t border-slate-700 pt-4 flex justify-between items-center">
              <span className="text-xl font-bold text-white">Total Payable</span>
              <span className="text-3xl font-serif font-black text-celestial-accent drop-shadow-lg">
                ₹{priceSummary.total}
              </span>
            </div>
            {!city && (
                <p className="text-xs text-center text-slate-500 mt-2 italic">Enter city to calculate exact shipping</p>
            )}
          </div>

          {/* Payment Section (QR Code) */}
          <div className="md:col-span-2 mt-4 bg-white/5 rounded-xl border border-celestial-accent/30 p-6 flex flex-col items-center text-center">
            <h3 className="text-celestial-glow font-serif font-bold text-xl mb-4">Payment Method</h3>
            
            <div className="bg-white p-3 rounded-lg shadow-lg mb-4">
               {/* Displaying QR Code */}
               <img 
                 src={PAYMENT_QR_URL} 
                 alt="Payment QR Code" 
                 className="w-48 h-48 md:w-56 md:h-56 object-contain"
               />
            </div>
            
            <p className="text-white font-bold text-lg mb-2">
              Scan to Pay <span className="text-celestial-accent">₹{priceSummary.total}</span>
            </p>
            <p className="text-sm text-slate-400 max-w-md mx-auto">
              1. Scan the QR code using any UPI app (GPay, PhonePe, Paytm).<br/>
              2. Complete the payment.<br/>
              3. Click the button below to send your order on WhatsApp.<br/>
              <span className="text-amber-400 font-semibold block mt-1">4. Important: Attach the payment screenshot in the chat.</span>
            </p>
          </div>

          <div className="md:col-span-2">
            <button 
              type="submit" 
              disabled={isSubmitting}
              className="w-full bg-celestial-accent hover:bg-amber-400 text-slate-900 font-black text-lg py-4 rounded-xl shadow-[0_0_20px_rgba(245,158,11,0.4)] hover:shadow-[0_0_30px_rgba(245,158,11,0.6)] transform hover:-translate-y-1 transition-all duration-300 uppercase tracking-wide disabled:opacity-70 disabled:cursor-not-allowed flex flex-col items-center justify-center gap-1"
            >
              <span>{isSubmitting ? 'Processing...' : 'Place Order via WhatsApp'}</span>
              <span className="text-xs font-semibold opacity-80 normal-case">(Don't forget to attach screenshot!)</span>
            </button>
            <p className="text-center text-slate-500 text-sm mt-3">
              Orders are logged instantly. Payment is confirmed via WhatsApp chat.
            </p>
          </div>

        </form>
      </div>
    </main>
  );
};

export default OrderForm;