import React, { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Menu, X, ArrowUpRight, ShieldCheck } from 'lucide-react';
import { VeridianLogo } from '../brand/VeridianLogo';
import { Button, Modal } from '../ui/DesignSystem';

interface MarketingLayoutProps {
  children: React.ReactNode;
  transparentHero?: boolean;
}

const NAV_LINKS = [
  { label: 'Platform', to: '/platform' },
  { label: 'Workflows', to: '/workflows' },
  { label: 'Compliance', to: '/compliance' },
  { label: 'Security', to: '/security' },
  { label: 'Contact', to: '/contact' },
];

export const MarketingLayout: React.FC<MarketingLayoutProps> = ({
  children,
  transparentHero = false,
}) => {
  const location = useLocation();
  const navigate = useNavigate();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [legalModal, setLegalModal] = useState<'privacy' | 'terms' | null>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 28);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, [location.pathname]);

  const overDarkHero = transparentHero && !scrolled && !mobileOpen;

  return (
    <div className="min-h-screen flex flex-col bg-[#F7F7F2] text-[#252D2A]">
      <header
        className={`fixed top-0 left-0 right-0 z-40 transition-all duration-200 ${
          overDarkHero
            ? 'bg-transparent border-b border-white/10'
            : 'bg-[#F7F7F2]/95 backdrop-blur-sm border-b border-[#E4E8E1]'
        }`}
      >
        <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12 h-[68px] flex items-center justify-between gap-6">
          <Link to="/" aria-label="Veridian home" className="shrink-0">
            <VeridianLogo variant={overDarkHero ? 'light' : 'dark'} size="md" />
          </Link>

          <nav aria-label="Primary" className="hidden lg:flex items-center gap-1">
            {NAV_LINKS.map((item) => {
              const active = location.pathname === item.to;
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  className={`relative px-3.5 py-2 text-[13px] font-medium transition-colors rounded-[6px] ${
                    overDarkHero
                      ? active
                        ? 'text-white bg-white/10'
                        : 'text-white/80 hover:text-white hover:bg-white/5'
                      : active
                        ? 'text-[#193D35] bg-[#E8EEE7]/80'
                        : 'text-[#69736E] hover:text-[#193D35] hover:bg-[#E8EEE7]/50'
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className="hidden lg:flex items-center gap-2.5">
            <Link
              to="/app/dashboard"
              className={`px-3.5 py-2 text-[13px] font-medium rounded-[6px] transition-colors ${
                overDarkHero
                  ? 'text-white/90 hover:text-white hover:bg-white/10'
                  : 'text-[#193D35] hover:bg-[#E8EEE7]/70'
              }`}
            >
              Sign In
            </Link>
            <Button
              size="sm"
              variant={overDarkHero ? 'brass' : 'primary'}
              onClick={() => navigate('/app/dashboard')}
              rightIcon={<ArrowUpRight className="w-3.5 h-3.5" />}
            >
              Interactive Demo
            </Button>
          </div>

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            className={`lg:hidden p-2 rounded-[6px] transition-colors cursor-pointer ${
              overDarkHero ? 'text-white hover:bg-white/10' : 'text-[#193D35] hover:bg-[#E8EEE7]'
            }`}
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>

        {/* Mobile Drawer Menu */}
        {mobileOpen && (
          <div className="lg:hidden bg-[#F7F7F2] border-b border-[#E4E8E1] px-5 py-4 space-y-1.5 animate-enter">
            {NAV_LINKS.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                className={`block px-3 py-2.5 rounded-[6px] text-sm font-medium ${
                  location.pathname === item.to
                    ? 'bg-[#E8EEE7] text-[#193D35]'
                    : 'text-[#252D2A] hover:bg-[#E8EEE7]/60'
                }`}
              >
                {item.label}
              </Link>
            ))}
            <div className="pt-3 mt-2 border-t border-[#E4E8E1] flex flex-col gap-2">
              <Button variant="secondary" onClick={() => navigate('/contact')}>
                Request a Demo
              </Button>
              <Button variant="primary" onClick={() => navigate('/app/dashboard')}>
                Enter Interactive Demo
              </Button>
            </div>
          </div>
        )}
      </header>

      <main className="flex-1">{children}</main>

      <footer className="bg-[#193D35] text-[#E8EEE7] border-t border-[#244A40]">
        <div className="max-w-[1280px] mx-auto px-5 sm:px-8 pt-16 pb-10">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 pb-12 border-b border-white/12">
            <div className="lg:col-span-4 space-y-4">
              <VeridianLogo variant="light" size="md" />
              <p className="text-sm text-[#A8B9A8] leading-relaxed max-w-xs">
                Controlled documentation for regulated life sciences. Purpose-built workflows for
                pharmaceutical manufacturing, biotechnology, and quality assurance.
              </p>
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-[6px] bg-white/6 border border-white/10 text-[11px] text-[#E8EEE7]/90">
                <ShieldCheck className="w-3.5 h-3.5 text-[#B39A6A]" />
                <span>Interactive Frontend Product Demonstration</span>
              </div>
            </div>

            <div className="lg:col-span-2">
              <h3 className="text-xs font-semibold uppercase tracking-[0.12em] text-[#B39A6A] mb-4">
                Product
              </h3>
              <ul className="space-y-2.5 text-sm text-[#E8EEE7]/80">
                <li>
                  <Link to="/app/documents" className="hover:text-white transition-colors">
                    Document Management
                  </Link>
                </li>
                <li>
                  <Link to="/workflows" className="hover:text-white transition-colors">
                    Approval Workflows
                  </Link>
                </li>
                <li>
                  <Link to="/compliance" className="hover:text-white transition-colors">
                    Electronic Signatures
                  </Link>
                </li>
                <li>
                  <Link to="/app/audit-trail" className="hover:text-white transition-colors">
                    Audit Trail
                  </Link>
                </li>
                <li>
                  <Link to="/app/editor/SOP-0042" className="hover:text-white transition-colors">
                    Word Integration
                  </Link>
                </li>
              </ul>
            </div>

            <div className="lg:col-span-2">
              <h3 className="text-xs font-semibold uppercase tracking-[0.12em] text-[#B39A6A] mb-4">
                Company
              </h3>
              <ul className="space-y-2.5 text-sm text-[#E8EEE7]/80">
                <li>
                  <Link to="/platform" className="hover:text-white transition-colors">
                    Platform Overview
                  </Link>
                </li>
                <li>
                  <Link to="/workflows" className="hover:text-white transition-colors">
                    Quality Operations
                  </Link>
                </li>
                <li>
                  <Link to="/contact" className="hover:text-white transition-colors">
                    Contact
                  </Link>
                </li>
              </ul>
            </div>

            <div className="lg:col-span-2">
              <h3 className="text-xs font-semibold uppercase tracking-[0.12em] text-[#B39A6A] mb-4">
                Resources
              </h3>
              <ul className="space-y-2.5 text-sm text-[#E8EEE7]/80">
                <li>
                  <Link to="/compliance" className="hover:text-white transition-colors">
                    Compliance Overview
                  </Link>
                </li>
                <li>
                  <Link to="/app/comparison" className="hover:text-white transition-colors">
                    Version Comparison
                  </Link>
                </li>
                <li>
                  <Link to="/security" className="hover:text-white transition-colors">
                    Security Architecture
                  </Link>
                </li>
              </ul>
            </div>

            <div className="lg:col-span-2">
              <h3 className="text-xs font-semibold uppercase tracking-[0.12em] text-[#B39A6A] mb-4">
                Contact
              </h3>
              <ul className="space-y-2.5 text-sm text-[#E8EEE7]/80">
                <li>
                  <Link to="/contact" className="hover:text-white transition-colors">
                    Contact Sales
                  </Link>
                </li>
                <li>
                  <Link to="/app/dashboard" className="hover:text-white transition-colors">
                    Launch Live Demo
                  </Link>
                </li>
                <li>
                  <a
                    href="mailto:demo-inquiries@veridian-dms.example"
                    className="text-xs text-[#A8B9A8] hover:text-white transition-colors break-all"
                  >
                    demo-inquiries@veridian-dms.example
                  </a>
                  <span className="block text-[10px] text-[#A8B9A8]/70 mt-0.5">
                    Simulated demo contact address
                  </span>
                </li>
              </ul>
            </div>
          </div>

          <div className="pt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[#A8B9A8]">
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
              <span>&copy; 2026 Veridian Document Systems (Demo)</span>
              <button
                type="button"
                onClick={() => setLegalModal('privacy')}
                className="hover:text-white transition-colors cursor-pointer"
              >
                Privacy
              </button>
              <button
                type="button"
                onClick={() => setLegalModal('terms')}
                className="hover:text-white transition-colors cursor-pointer"
              >
                Terms
              </button>
            </div>
            <div className="inline-flex items-center gap-2 text-xs text-[#E8EEE7]/80">
              <span className="w-2 h-2 rounded-full bg-[#42785B]" />
              <span>Local Demo Environment Active</span>
            </div>
          </div>
        </div>
      </footer>

      <Modal
        open={legalModal !== null}
        onClose={() => setLegalModal(null)}
        title={legalModal === 'privacy' ? 'Demo Privacy Notice' : 'Demo Terms of Evaluation'}
        subtitle="Veridian Interactive Pharmaceutical DMS Demonstration"
        footer={
          <Button variant="primary" size="sm" onClick={() => setLegalModal(null)}>
            Close
          </Button>
        }
      >
        <div className="space-y-3 text-sm text-[#252D2A] leading-relaxed">
          {legalModal === 'privacy' ? (
            <>
              <p>
                This Veridian Pharmaceutical Document Management System is a client-side interactive
                product demonstration. No backend server, external database, or remote analytics
                service receives data entered during your session.
              </p>
              <p className="text-[#69736E] text-xs">
                Changes made during evaluation are persisted exclusively in your browser&apos;s
                localStorage and may be cleared at any time using the Reset Demo Data control.
              </p>
            </>
          ) : (
            <>
              <p>
                All organizations (including Helixor Biopharmaceuticals), personnel names, SOP
                procedures, audit logs, and electronic signature records displayed in this
                application are fictional demonstration artifacts.
              </p>
              <p className="text-[#69736E] text-xs">
                Simulated electronic signatures and audit trails illustrate software design concepts
                and do not constitute legally binding signatures or a validated 21 CFR Part 11
                system.
              </p>
            </>
          )}
        </div>
      </Modal>
    </div>
  );
};
