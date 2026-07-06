import { Phone, AlertTriangle, Flame, Heart, Shield, Truck, Zap, Anchor, Baby, Brain, Train, Building } from 'lucide-react';

const emergencyContacts = [
  {
    category: 'Police',
    color: 'from-blue-600 to-indigo-700',
    bg: 'bg-blue-50 dark:bg-blue-900/20',
    border: 'border-blue-200 dark:border-blue-800',
    iconBg: 'bg-blue-100 dark:bg-blue-900/40',
    iconColor: 'text-blue-600 dark:text-blue-400',
    icon: Shield,
    contacts: [
      { name: 'Police', number: '100', description: 'Immediate police assistance' },
      { name: 'Women Helpline', number: '1091', description: 'Women in distress helpline' },
      { name: 'Cyber Crime', number: '1930', description: 'Report cyber crime & fraud' },
    ],
  },
  {
    category: 'Fire & Rescue',
    color: 'from-orange-500 to-red-600',
    bg: 'bg-orange-50 dark:bg-orange-900/20',
    border: 'border-orange-200 dark:border-orange-800',
    iconBg: 'bg-orange-100 dark:bg-orange-900/40',
    iconColor: 'text-orange-600 dark:text-orange-400',
    icon: Flame,
    contacts: [
      { name: 'Fire Brigade', number: '101', description: 'Fire emergency & rescue' },
      { name: 'Forest Fire', number: '1800-180-4444', description: 'Report forest or wildfire' },
      { name: 'Disaster Management', number: '108', description: 'NDRF disaster response' },
    ],
  },
  {
    category: 'Medical & Ambulance',
    color: 'from-rose-500 to-pink-600',
    bg: 'bg-rose-50 dark:bg-rose-900/20',
    border: 'border-rose-200 dark:border-rose-800',
    iconBg: 'bg-rose-100 dark:bg-rose-900/40',
    iconColor: 'text-rose-600 dark:text-rose-400',
    icon: Heart,
    contacts: [
      { name: 'Ambulance', number: '108', description: 'Free ambulance service (all states)' },
      { name: 'AIIMS Emergency', number: '011-26588500', description: 'AIIMS New Delhi emergency' },
      { name: 'Blood Bank', number: '104', description: 'Health helpline & blood bank' },
    ],
  },
  {
    category: 'National Emergency',
    color: 'from-red-600 to-rose-700',
    bg: 'bg-red-50 dark:bg-red-900/20',
    border: 'border-red-200 dark:border-red-800',
    iconBg: 'bg-red-100 dark:bg-red-900/40',
    iconColor: 'text-red-600 dark:text-red-400',
    icon: AlertTriangle,
    contacts: [
      { name: 'National Emergency', number: '112', description: 'Single emergency number (Police/Fire/Ambulance)' },
      { name: 'NDRF Helpline', number: '011-24363260', description: 'National Disaster Response Force' },
      { name: 'PM Helpline', number: '1800-11-0031', description: 'Prime Minister helpline' },
    ],
  },
  {
    category: 'Child & Women Safety',
    color: 'from-purple-500 to-violet-600',
    bg: 'bg-purple-50 dark:bg-purple-900/20',
    border: 'border-purple-200 dark:border-purple-800',
    iconBg: 'bg-purple-100 dark:bg-purple-900/40',
    iconColor: 'text-purple-600 dark:text-purple-400',
    icon: Baby,
    contacts: [
      { name: 'Childline', number: '1098', description: 'Child abuse & missing children' },
      { name: 'Women Helpline (DV)', number: '181', description: 'Domestic violence helpline' },
      { name: 'Anti Human Trafficking', number: '1800-419-8588', description: 'Report human trafficking' },
    ],
  },
  {
    category: 'Mental Health',
    color: 'from-emerald-500 to-green-600',
    bg: 'bg-emerald-50 dark:bg-emerald-900/20',
    border: 'border-emerald-200 dark:border-emerald-800',
    iconBg: 'bg-emerald-100 dark:bg-emerald-900/40',
    iconColor: 'text-emerald-600 dark:text-emerald-400',
    icon: Brain,
    contacts: [
      { name: 'iCall (TISS)', number: '9152987821', description: 'Mental health counselling' },
      { name: 'Vandrevala Foundation', number: '1860-2662-345', description: '24/7 mental health helpline' },
      { name: 'NIMHANS', number: '080-46110007', description: 'National mental health helpline' },
    ],
  },
  {
    category: 'Road & Transport',
    color: 'from-yellow-500 to-amber-600',
    bg: 'bg-yellow-50 dark:bg-yellow-900/20',
    border: 'border-yellow-200 dark:border-yellow-800',
    iconBg: 'bg-yellow-100 dark:bg-yellow-900/40',
    iconColor: 'text-yellow-600 dark:text-yellow-400',
    icon: Truck,
    contacts: [
      { name: 'Road Accident Emergency', number: '1073', description: 'National highway accident helpline' },
      { name: 'Traffic Police', number: '103', description: 'Traffic emergency & accidents' },
      { name: 'NHAI Helpline', number: '1033', description: 'National highway authority helpline' },
    ],
  },
  {
    category: 'Railways',
    color: 'from-cyan-500 to-teal-600',
    bg: 'bg-cyan-50 dark:bg-cyan-900/20',
    border: 'border-cyan-200 dark:border-cyan-800',
    iconBg: 'bg-cyan-100 dark:bg-cyan-900/40',
    iconColor: 'text-cyan-600 dark:text-cyan-400',
    icon: Train,
    contacts: [
      { name: 'Railway Emergency', number: '182', description: 'Railway accident & security' },
      { name: 'Railway Enquiry', number: '139', description: 'Train info & complaints' },
      { name: 'Railway Police (RPF)', number: '1800-111-322', description: 'Railway protection force' },
    ],
  },
  {
    category: 'Utilities & Gas',
    color: 'from-gray-500 to-slate-600',
    bg: 'bg-gray-50 dark:bg-gray-800/50',
    border: 'border-gray-200 dark:border-gray-700',
    iconBg: 'bg-gray-100 dark:bg-gray-700',
    iconColor: 'text-gray-600 dark:text-gray-400',
    icon: Zap,
    contacts: [
      { name: 'Gas Leak (IGL)', number: '1800-102-5109', description: 'Indraprastha Gas emergency' },
      { name: 'Electricity Emergency', number: '1912', description: 'Power outage & electrical fault' },
      { name: 'Water Emergency', number: '1916', description: 'Water supply emergency' },
    ],
  },
  {
    category: 'Coastal & Flood',
    color: 'from-blue-400 to-cyan-600',
    bg: 'bg-sky-50 dark:bg-sky-900/20',
    border: 'border-sky-200 dark:border-sky-800',
    iconBg: 'bg-sky-100 dark:bg-sky-900/40',
    iconColor: 'text-sky-600 dark:text-sky-400',
    icon: Anchor,
    contacts: [
      { name: 'Indian Coast Guard', number: '1554', description: 'Maritime & coastal emergency' },
      { name: 'Flood Relief', number: '1070', description: 'State disaster control room' },
      { name: 'CWC Flood Helpline', number: '1800-11-8797', description: 'Central Water Commission flood info' },
    ],
  },
  {
    category: 'Senior Citizens',
    color: 'from-pink-500 to-rose-500',
    bg: 'bg-pink-50 dark:bg-pink-900/20',
    border: 'border-pink-200 dark:border-pink-800',
    iconBg: 'bg-pink-100 dark:bg-pink-900/40',
    iconColor: 'text-pink-600 dark:text-pink-400',
    icon: Building,
    contacts: [
      { name: 'Senior Citizen Helpline', number: '14567', description: 'Elder abuse & assistance' },
      { name: 'Pension Helpline', number: '1800-11-1960', description: 'Pension & retirement issues' },
      { name: 'Elder Line', number: '14567', description: '24/7 senior citizen support' },
    ],
  },
  {
    category: 'Anti-Corruption & Legal',
    color: 'from-indigo-500 to-violet-600',
    bg: 'bg-indigo-50 dark:bg-indigo-900/20',
    border: 'border-indigo-200 dark:border-indigo-800',
    iconBg: 'bg-indigo-100 dark:bg-indigo-900/40',
    iconColor: 'text-indigo-600 dark:text-indigo-400',
    icon: Shield,
    contacts: [
      { name: 'Anti-Corruption (CBI)', number: '1800-11-0180', description: 'Report corruption & bribery' },
      { name: 'Legal Aid', number: '15100', description: 'Free legal aid helpline (NALSA)' },
      { name: 'Consumer Helpline', number: '1800-11-4000', description: 'Consumer complaints & fraud' },
    ],
  },
];

const EmergencyPage = () => (
  <div className="space-y-8 animate-slide-up">
    {/* Header Banner */}
    <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-orange-600 via-red-600 to-rose-700 p-8 text-white shadow-2xl shadow-red-500/20">
      <div className="absolute inset-0 opacity-10 bg-[radial-gradient(circle_at_20%_50%,white_1px,transparent_1px)] bg-[length:20px_20px]" />
      {/* Indian flag stripe accent */}
      <div className="absolute top-0 left-0 right-0 h-1.5 flex">
        <div className="flex-1 bg-orange-400" />
        <div className="flex-1 bg-white/60" />
        <div className="flex-1 bg-green-500" />
      </div>
      <div className="relative flex items-center justify-between mt-2">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <div className="w-3 h-3 rounded-full bg-white animate-pulse" />
            <span className="text-red-200 font-medium text-sm uppercase tracking-wider">🇮🇳 India Emergency Services</span>
          </div>
          <h1 className="text-4xl font-bold">Emergency Contacts</h1>
          <p className="text-red-200 mt-2 max-w-lg">
            Quick access to all Indian emergency services. In a life-threatening situation, always call{' '}
            <span className="text-white font-bold">112</span> immediately.
          </p>
        </div>
        <div className="hidden md:flex items-center justify-center w-24 h-24 rounded-full bg-white/10 backdrop-blur-sm border border-white/20">
          <AlertTriangle className="w-12 h-12 text-white" />
        </div>
      </div>
    </div>

    {/* Quick Dial */}
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
      {[
        { label: 'National Emergency', number: '112', desc: 'Police / Fire / Ambulance', color: 'from-red-500 to-rose-600', shadow: 'shadow-red-500/30' },
        { label: 'Ambulance', number: '108', desc: 'Free ambulance all states', color: 'from-pink-500 to-rose-500', shadow: 'shadow-pink-500/30' },
        { label: 'Police', number: '100', desc: 'Immediate police help', color: 'from-blue-600 to-indigo-600', shadow: 'shadow-blue-500/30' },
      ].map(({ label, number, desc, color, shadow }) => (
        <a key={number} href={`tel:${number}`}
          className={`flex items-center gap-4 p-5 rounded-2xl bg-gradient-to-r ${color} text-white shadow-lg ${shadow} hover:scale-105 transition-transform duration-200 cursor-pointer`}>
          <div className="w-12 h-12 rounded-xl bg-white/20 flex items-center justify-center flex-shrink-0">
            <Phone className="w-6 h-6" />
          </div>
          <div>
            <p className="text-white/80 text-xs font-medium uppercase tracking-wider">{label}</p>
            <p className="text-2xl font-bold">{number}</p>
            <p className="text-white/70 text-xs">{desc}</p>
          </div>
        </a>
      ))}
    </div>

    {/* All Emergency Numbers */}
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {emergencyContacts.map(({ category, bg, border, iconBg, iconColor, icon: Icon, contacts }) => (
        <div key={category} className={`card p-6 border ${border}`}>
          <div className="flex items-center gap-3 mb-4">
            <div className={`w-10 h-10 rounded-xl ${iconBg} flex items-center justify-center`}>
              <Icon className={`w-5 h-5 ${iconColor}`} />
            </div>
            <h3 className="font-bold text-gray-900 dark:text-gray-100">{category}</h3>
          </div>
          <div className="space-y-3">
            {contacts.map(({ name, number, description }) => (
              <div key={name} className={`flex items-center justify-between p-3 rounded-xl ${bg} group`}>
                <div className="min-w-0 flex-1">
                  <p className="font-semibold text-sm text-gray-900 dark:text-gray-100">{name}</p>
                  <p className="text-xs text-gray-500 dark:text-gray-400 truncate">{description}</p>
                </div>
                <a href={`tel:${number.replace(/\D/g, '')}`}
                  className="flex items-center gap-2 ml-3 px-3 py-1.5 rounded-lg bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-900 dark:text-gray-100 font-bold text-sm hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors flex-shrink-0 shadow-sm">
                  <Phone className="w-3.5 h-3.5 text-green-500" />
                  {number}
                </a>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>

    <p className="text-center text-xs text-gray-400 dark:text-gray-500 pb-4">
      🇮🇳 All numbers are valid for India. Some numbers may vary by state. Always verify with local authorities.
    </p>
  </div>
);

export default EmergencyPage;
