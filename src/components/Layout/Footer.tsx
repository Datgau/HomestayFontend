import React from 'react';
import { Link } from 'react-router-dom';

const Footer: React.FC = () => {
  const currentYear = new Date().getFullYear();

  const footerLinks = {
    company: [
      { label: 'About Us', href: '/about' },
      { label: 'Contact', href: '/contact' },
      { label: 'Careers', href: '/careers' },
      { label: 'Blog', href: '/blog' },
    ],
    services: [
      { label: 'Room Booking', href: '/rooms' },
      { label: 'Special Offers', href: '/offers' },
      { label: 'Group Bookings', href: '/group-bookings' },
      { label: 'Gift Cards', href: '/gift-cards' },
    ],
    support: [
      { label: 'Help Center', href: '/help' },
      { label: 'Booking Policy', href: '/policy' },
      { label: 'Cancellation', href: '/cancellation' },
      { label: 'FAQ', href: '/faq' },
    ],
  };

  return (
    <footer className="bg-gradient-to-r from-earth-800 to-mushroom-800 text-white">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {/* Brand Section */}
          <div className="lg:col-span-1">
            <div className="flex items-center space-x-2 mb-4">
              <div className="text-4xl animate-float">🍄</div>
              <div className="font-display text-2xl text-white">
                Mushroom Homestay
              </div>
            </div>
            <p className="text-mushroom-100 mb-4 font-mushroom">
              Experience the magic of nature in our cozy mushroom-themed homestay. 
              Where comfort meets whimsy in the heart of the forest.
            </p>
            <div className="flex space-x-4">
              <a 
                href="#" 
                className="text-mushroom-200 hover:text-white transition-colors text-xl"
                aria-label="Facebook"
              >
                📘
              </a>
              <a 
                href="#" 
                className="text-mushroom-200 hover:text-white transition-colors text-xl"
                aria-label="Instagram"
              >
                📷
              </a>
              <a 
                href="#" 
                className="text-mushroom-200 hover:text-white transition-colors text-xl"
                aria-label="Twitter"
              >
                🐦
              </a>
              <a 
                href="#" 
                className="text-mushroom-200 hover:text-white transition-colors text-xl"
                aria-label="YouTube"
              >
                📺
              </a>
            </div>
          </div>

          {/* Company Links */}
          <div>
            <h3 className="font-display text-lg mb-4 text-mushroom-100">Company</h3>
            <ul className="space-y-2">
              {footerLinks.company.map((link) => (
                <li key={link.label}>
                  <Link
                    to={link.href}
                    className="text-mushroom-200 hover:text-white transition-colors font-mushroom"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Services Links */}
          <div>
            <h3 className="font-display text-lg mb-4 text-mushroom-100">Services</h3>
            <ul className="space-y-2">
              {footerLinks.services.map((link) => (
                <li key={link.label}>
                  <Link
                    to={link.href}
                    className="text-mushroom-200 hover:text-white transition-colors font-mushroom"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Support Links */}
          <div>
            <h3 className="font-display text-lg mb-4 text-mushroom-100">Support</h3>
            <ul className="space-y-2">
              {footerLinks.support.map((link) => (
                <li key={link.label}>
                  <Link
                    to={link.href}
                    className="text-mushroom-200 hover:text-white transition-colors font-mushroom"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Contact Info */}
        <div className="border-t border-mushroom-700 mt-8 pt-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="flex items-center space-x-3">
              <div className="text-2xl">📍</div>
              <div>
                <h4 className="font-mushroom text-mushroom-100">Address</h4>
                <p className="text-mushroom-200 text-sm">
                  123 Forest Lane, Mushroom Valley<br />
                  Nature Reserve, Vietnam
                </p>
              </div>
            </div>
            <div className="flex items-center space-x-3">
              <div className="text-2xl">📞</div>
              <div>
                <h4 className="font-mushroom text-mushroom-100">Phone</h4>
                <p className="text-mushroom-200 text-sm">
                  +84 123 456 789<br />
                  Available 24/7
                </p>
              </div>
            </div>
            <div className="flex items-center space-x-3">
              <div className="text-2xl">✉️</div>
              <div>
                <h4 className="font-mushroom text-mushroom-100">Email</h4>
                <p className="text-mushroom-200 text-sm">
                  info@mushroomhomestay.com<br />
                  booking@mushroomhomestay.com
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="border-t border-mushroom-700 mt-8 pt-8 flex flex-col md:flex-row justify-between items-center">
          <div className="text-mushroom-200 text-sm font-mushroom mb-4 md:mb-0">
            © {currentYear} Mushroom Homestay. All rights reserved. Made with 🍄 and ❤️
          </div>
          <div className="flex space-x-6 text-sm">
            <Link to="/privacy" className="text-mushroom-200 hover:text-white transition-colors">
              Privacy Policy
            </Link>
            <Link to="/terms" className="text-mushroom-200 hover:text-white transition-colors">
              Terms of Service
            </Link>
            <Link to="/cookies" className="text-mushroom-200 hover:text-white transition-colors">
              Cookie Policy
            </Link>
          </div>
        </div>
      </div>

      {/* Decorative Elements */}
      <div className="absolute bottom-0 left-0 w-full h-1 bg-gradient-to-r from-forest-400 via-mushroom-400 to-earth-400"></div>
    </footer>
  );
};

export default React.memo(Footer);