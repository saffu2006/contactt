import { Contact, Shield, Users, Heart, Bookmark, AlertTriangle, Zap, Lock, Globe, Star } from 'lucide-react';

const features = [
  { icon: Users, title: 'Contact Management', desc: 'Add, edit, delete and organize all your contacts in one place with powerful search and filtering.', color: 'text-violet-600', bg: 'bg-violet-100 dark:bg-violet-900/30' },
  { icon: Heart, title: 'Favorites', desc: 'Mark your most important contacts as favorites for quick and easy access anytime.', color: 'text-rose-600', bg: 'bg-rose-100 dark:bg-rose-900/30' },
  { icon: Bookmark, title: 'Bookmarks', desc: "Browse and bookmark other users' contacts to keep track of people you interact with.", color: 'text-indigo-600', bg: 'bg-indigo-100 dark:bg-indigo-900/30' },
  { icon: AlertTriangle, title: 'Emergency Contacts', desc: 'Instant access to all emergency services — police, fire, ambulance, and more.', color: 'text-orange-600', bg: 'bg-orange-100 dark:bg-orange-900/30' },
  { icon: Shield, title: 'Role-Based Access', desc: 'Admins get full system control while users manage their own contacts securely.', color: 'text-emerald-600', bg: 'bg-emerald-100 dark:bg-emerald-900/30' },
  { icon: Lock, title: 'JWT Authentication', desc: 'Secure login and registration with encrypted passwords and token-based sessions.', color: 'text-blue-600', bg: 'bg-blue-100 dark:bg-blue-900/30' },
  { icon: Zap, title: 'Real-time Updates', desc: 'Instant UI updates after every action — no page reloads needed.', color: 'text-yellow-600', bg: 'bg-yellow-100 dark:bg-yellow-900/30' },
  { icon: Globe, title: 'Responsive Design', desc: 'Fully responsive UI that works beautifully on desktop, tablet, and mobile.', color: 'text-cyan-600', bg: 'bg-cyan-100 dark:bg-cyan-900/30' },
];

const techStack = [
  { name: 'React 19', desc: 'Frontend UI library', color: 'bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400' },
  { name: 'Vite', desc: 'Build tool', color: 'bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-400' },
  { name: 'Tailwind CSS', desc: 'Styling', color: 'bg-cyan-100 dark:bg-cyan-900/30 text-cyan-700 dark:text-cyan-400' },
  { name: 'Node.js', desc: 'Backend runtime', color: 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400' },
  { name: 'Express.js', desc: 'Web framework', color: 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300' },
  { name: 'Prisma ORM', desc: 'Database ORM', color: 'bg-indigo-100 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-400' },
  { name: 'PostgreSQL', desc: 'Database', color: 'bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400' },
  { name: 'JWT', desc: 'Authentication', color: 'bg-rose-100 dark:bg-rose-900/30 text-rose-700 dark:text-rose-400' },
];

const AboutPage = () => (
  <div className="space-y-12 animate-slide-up max-w-5xl mx-auto">
    {/* Hero */}
    <div className="text-center space-y-4">
      <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-br from-violet-600 to-indigo-600 rounded-3xl shadow-2xl shadow-violet-500/30 mb-2">
        <Contact className="w-10 h-10 text-white" />
      </div>
      <h1 className="text-4xl font-bold bg-gradient-to-r from-violet-600 via-indigo-600 to-purple-600 bg-clip-text text-transparent">
        ContactHub
      </h1>
      <p className="text-xl text-gray-600 dark:text-gray-400 max-w-2xl mx-auto leading-relaxed">
        A modern, full-stack contact management system built for individuals and teams to organize, share, and access contacts efficiently.
      </p>
      <div className="flex items-center justify-center gap-2 text-amber-500">
        {[...Array(5)].map((_, i) => <Star key={i} className="w-5 h-5 fill-amber-500" />)}
        <span className="text-gray-600 dark:text-gray-400 text-sm ml-1">Premium Quality</span>
      </div>
    </div>

    {/* Features */}
    <div>
      <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100 text-center mb-8">Features</h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {features.map(({ icon: Icon, title, desc, color, bg }) => (
          <div key={title} className="card-hover p-5 text-center">
            <div className={`w-12 h-12 rounded-2xl ${bg} flex items-center justify-center mx-auto mb-3`}>
              <Icon className={`w-6 h-6 ${color}`} />
            </div>
            <h3 className="font-bold text-gray-900 dark:text-gray-100 mb-1 text-sm">{title}</h3>
            <p className="text-xs text-gray-500 dark:text-gray-400 leading-relaxed">{desc}</p>
          </div>
        ))}
      </div>
    </div>

    {/* Tech Stack */}
    <div className="card p-8">
      <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100 text-center mb-6">Tech Stack</h2>
      <div className="flex flex-wrap justify-center gap-3">
        {techStack.map(({ name, desc, color }) => (
          <div key={name} className={`px-4 py-2 rounded-xl ${color} text-center`}>
            <p className="font-bold text-sm">{name}</p>
            <p className="text-xs opacity-70">{desc}</p>
          </div>
        ))}
      </div>
    </div>

    {/* How it works */}
    <div>
      <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100 text-center mb-8">How It Works</h2>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        {[
          { step: '01', title: 'Register & Choose Role', desc: 'Sign up as a User or Admin. Admins get full system access, users manage their own contacts.', color: 'from-violet-600 to-indigo-600' },
          { step: '02', title: 'Manage Contacts', desc: 'Add contacts with photos, mark favorites, search, filter, and organize everything easily.', color: 'from-indigo-600 to-blue-600' },
          { step: '03', title: 'Collaborate & Stay Safe', desc: 'Bookmark others\' contacts, access emergency services, and stay connected always.', color: 'from-blue-600 to-cyan-600' },
        ].map(({ step, title, desc, color }) => (
          <div key={step} className="card p-6 text-center">
            <div className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${color} flex items-center justify-center mx-auto mb-4 shadow-lg`}>
              <span className="text-white font-bold text-lg">{step}</span>
            </div>
            <h3 className="font-bold text-gray-900 dark:text-gray-100 mb-2">{title}</h3>
            <p className="text-sm text-gray-500 dark:text-gray-400 leading-relaxed">{desc}</p>
          </div>
        ))}
      </div>
    </div>

    <div className="text-center pb-4">
      <p className="text-sm text-gray-400 dark:text-gray-500">Built with ❤️ using React, Node.js, Prisma & PostgreSQL</p>
      <p className="text-xs text-gray-300 dark:text-gray-600 mt-1">Version 1.0.0 • ContactHub © 2024</p>
    </div>
  </div>
);

export default AboutPage;
