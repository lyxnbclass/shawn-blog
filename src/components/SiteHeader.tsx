import { Cpu, Github, Menu, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { siteConfig } from '../config/site';

function isActivePath(currentPath: string, href: string) {
  if (href === '/') {
    return currentPath === '/';
  }

  return currentPath === href || currentPath.startsWith(`${href}/`);
}

export function SiteHeader() {
  const [isOpen, setIsOpen] = useState(false);
  const [path, setPath] = useState(window.location.pathname);

  useEffect(() => {
    const onPopState = () => setPath(window.location.pathname);
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  return (
    <header className="site-header">
      <a className="brand" href="/" aria-label="返回首页">
        <Cpu aria-hidden="true" size={20} />
        <span>{siteConfig.name}</span>
      </a>
      <button
        className="icon-button nav-toggle"
        type="button"
        aria-label={isOpen ? '关闭导航' : '打开导航'}
        aria-expanded={isOpen}
        onClick={() => setIsOpen((value) => !value)}
      >
        {isOpen ? <X aria-hidden="true" size={20} /> : <Menu aria-hidden="true" size={20} />}
      </button>
      <nav className={isOpen ? 'site-nav site-nav--open' : 'site-nav'} aria-label="主导航">
        {siteConfig.navigation.map((item) => (
          <a
            key={item.href}
            className={isActivePath(path, item.href) ? 'active' : ''}
            href={item.href}
            onClick={() => setIsOpen(false)}
          >
            {item.label}
          </a>
        ))}
        <a className="nav-github" href={siteConfig.github} target="_blank" rel="noreferrer">
          <Github aria-hidden="true" size={18} />
          GitHub
        </a>
      </nav>
    </header>
  );
}
