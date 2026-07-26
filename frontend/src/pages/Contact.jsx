import { useState } from 'react';
import emailjs from '@emailjs/browser';

const Contact = () => {
  const [formData, setFormData] = useState({ name: '', email: '', message: '' });
  const [status, setStatus] = useState({ loading: false, message: '', error: false });

  const updateField = (field) => (event) => {
    setFormData((prev) => ({ ...prev, [field]: event.target.value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setStatus({ loading: true, message: '', error: false });

    try {
      await emailjs.send(
        import.meta.env.VITE_EMAILJS_SERVICE_ID,
        import.meta.env.VITE_EMAILJS_TEMPLATE_ID,
        {
          name: formData.name,
        //   email: formData.email,
          message: formData.message,
          subject: `Contact request from ${formData.name}`,
          reply_to: formData.email,
        },
        import.meta.env.VITE_EMAILJS_PUBLIC_KEY
      );

      setStatus({ loading: false, message: 'Message sent! We will get back to you shortly.', error: false });
      setFormData({ name: '', email: '', message: '' });
    } catch (error) {
      setStatus({ loading: false, message: 'Failed to send message. Please try again later.', error: true });
      console.error('EmailJS error:', error);
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-5 py-20">
      <div className="mb-10 space-y-3 text-center">
        <h1 className="font-display text-4xl font-semibold">Contact us</h1>
        <p className="text-ink/60 max-w-2xl mx-auto">
          Have a question or want to collaborate? Send us a message and we will reply as soon as possible.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6 rounded-sm border border-ink/10 bg-white p-8 shadow-sm">
        <div>
          <label htmlFor="name" className="label">Name</label>
          <input
            id="name"
            type="text"
            required
            className="input-field"
            value={formData.name}
            onChange={updateField('name')}
          />
        </div>

        <div>
          <label htmlFor="email" className="label">Email</label>
          <input
            id="email"
            type="email"
            required
            className="input-field"
            value={formData.email}
            onChange={updateField('email')}
          />
        </div>

        <div>
          <label htmlFor="message" className="label">Message</label>
          <textarea
            id="message"
            required
            rows="6"
            className="input-field resize-none"
            value={formData.message}
            onChange={updateField('message')}
          />
        </div>

        <button type="submit" disabled={status.loading} className="btn-primary w-full">
          {status.loading ? 'Sending…' : 'Send message'}
        </button>

        {status.message && (
          <p className={`text-sm ${status.error ? 'text-red-600' : 'text-forest-500'}`}>
            {status.message}
          </p>
        )}
      </form>
    </div>
  );
};

export default Contact;
