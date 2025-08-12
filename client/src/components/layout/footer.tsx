import { Link } from "wouter";

export default function Footer() {
  return (
    <footer className="bg-white border-t border-gray-200">
      <div className="max-w-7xl mx-auto py-12 px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="col-span-1">
            <h3 className="text-lg font-bold text-primary mb-4">LifeGuard Pro</h3>
            <p className="text-neutral text-sm">
              Comprehensive lifestyle protection for modern living. Protecting what matters most.
            </p>
          </div>
          <div>
            <h4 className="font-medium text-text mb-4">Products</h4>
            <ul className="space-y-2 text-sm text-neutral">
              <li><Link href="/#lifestyle-products"><a className="hover:text-text">Lifestyle Protection</a></Link></li>
              <li><Link href="/#digital-products"><a className="hover:text-text">Digital Products</a></Link></li>
              <li><Link href="/#"><a className="hover:text-text">Pricing</a></Link></li>
            </ul>
          </div>
          <div>
            <h4 className="font-medium text-text mb-4">Support</h4>
            <ul className="space-y-2 text-sm text-neutral">
              <li><a href="#" className="hover:text-text">Help Center</a></li>
              <li><a href="#" className="hover:text-text">Contact Us</a></li>
              <li><a href="#" className="hover:text-text">Claims</a></li>
            </ul>
          </div>
          <div>
            <h4 className="font-medium text-text mb-4">Legal</h4>
            <ul className="space-y-2 text-sm text-neutral">
              <li><a href="#" className="hover:text-text">Privacy Policy</a></li>
              <li><a href="#" className="hover:text-text">Terms of Service</a></li>
              <li><a href="#" className="hover:text-text">Cookie Policy</a></li>
            </ul>
          </div>
        </div>
        <div className="mt-8 pt-8 border-t border-gray-200">
          <p className="text-center text-sm text-neutral">
            © 2024 LifeGuard Pro. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}
