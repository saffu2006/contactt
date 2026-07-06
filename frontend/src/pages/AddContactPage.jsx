import ContactForm from '../components/ContactForm';
import { UserPlus } from 'lucide-react';

const AddContactPage = () => (
  <div className="max-w-2xl mx-auto animate-slide-up">
    <div className="mb-6">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-violet-600 to-indigo-600 flex items-center justify-center shadow-lg shadow-violet-500/30">
          <UserPlus className="w-5 h-5 text-white" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">Add New Contact</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400">Fill in the details below to create a new contact</p>
        </div>
      </div>
    </div>
    <div className="card p-6 shadow-lg">
      <ContactForm />
    </div>
  </div>
);

export default AddContactPage;
