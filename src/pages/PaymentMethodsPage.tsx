import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { CreditCard, Plus, Trash2, CheckCircle, ChevronRight, ShieldCheck, Lock } from 'lucide-react';
import { CreditCardGraphic } from '../components/common/CreditCardGraphic';
import { useAppDispatch } from '../redux/hooks';
import { showToast } from '../redux/slices/uiSlice';

export const PaymentMethodsPage: React.FC = () => {
  const dispatch = useAppDispatch();
  const [showAddCard, setShowAddCard] = useState(false);
  const [newCard, setNewCard] = useState({
    cardNumber: '•••• •••• •••• 4242',
    cardHolder: 'SAJIDOR RAHMAN',
    expiryDate: '12/28',
    cvv: '923',
    cardType: 'Mastercard' as const,
  });

  return (
    <div className="space-y-8 pb-20">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-2 text-xs font-semibold text-slate-400">
        <Link to="/profile" className="hover:text-slate-700">Profile</Link>
        <ChevronRight size={14} />
        <span className="text-[#272561] font-bold">Payment Methods</span>
      </nav>

      {/* Header */}
      <div className="bg-white rounded-3xl p-6 md:p-8 border border-slate-100 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-extrabold text-slate-900 tracking-tight">
            Payment & Wallet Methods
          </h1>
          <p className="text-xs md:text-sm text-slate-500 mt-1">
            Securely manage your credit cards, debit cards, and linked digital payment methods
          </p>
        </div>

        <button
          onClick={() => setShowAddCard(true)}
          className="px-5 py-2.5 rounded-full bg-[#272561] text-white text-xs font-bold hover:bg-[#3B388D] transition-colors flex items-center gap-1.5 shadow-md shadow-indigo-950/20 self-start sm:self-auto"
        >
          <Plus size={15} /> Add New Card
        </button>
      </div>

      {/* Saved Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {/* Card 1 matching the reference image layout */}
        <div className="space-y-3">
          <CreditCardGraphic
            cardNumber="•••• •••• •••• 4242"
            cardHolder="SAJIDOR RAHMAN"
            expiryDate="12/28"
            cardType="Mastercard"
            className="w-full"
          />
          <div className="p-4 bg-white rounded-2xl border border-slate-100 flex items-center justify-between text-xs">
            <span className="text-emerald-600 font-bold flex items-center gap-1">
              <CheckCircle size={14} /> Default Card
            </span>
            <span className="text-slate-400">Expires 12/28</span>
          </div>
        </div>

        {/* Card 2 Visa */}
        <div className="space-y-3">
          <CreditCardGraphic
            cardNumber="•••• •••• •••• 8819"
            cardHolder="SAJIDOR RAHMAN"
            expiryDate="09/27"
            cardType="Visa"
            className="w-full"
          />
          <div className="p-4 bg-white rounded-2xl border border-slate-100 flex items-center justify-between text-xs">
            <button
              onClick={() => dispatch(showToast({ message: 'Set Visa as default', type: 'success' }))}
              className="text-[#272561] font-bold hover:underline"
            >
              Set as Default
            </button>
            <button
              onClick={() => dispatch(showToast({ message: 'Card removed', type: 'info' }))}
              className="text-slate-400 hover:text-rose-500"
            >
              <Trash2 size={16} />
            </button>
          </div>
        </div>
      </div>

      {/* Security Guarantee */}
      <div className="p-6 rounded-3xl bg-indigo-50/60 border border-indigo-100 flex items-center gap-4 text-xs text-indigo-950">
        <ShieldCheck size={28} className="text-[#272561] flex-shrink-0" />
        <div>
          <h4 className="font-bold text-sm text-slate-900">256-Bit SSL Military Grade Encryption</h4>
          <p className="text-slate-600 mt-0.5">
            Your card details are tokenized securely with PCI-DSS Level 1 compliance. We never store your raw CVV numbers.
          </p>
        </div>
      </div>
    </div>
  );
};
