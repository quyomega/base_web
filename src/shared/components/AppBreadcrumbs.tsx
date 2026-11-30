import './AppBreadcrumbs.css';

export type BreadcrumbItem = {
  label: string;
  href?: string;
};

export function AppBreadcrumbs({ items }: { items: BreadcrumbItem[] }) {
  return (
    <nav className="breadcrumb-bar" aria-label="breadcrumb">
      <ol className="breadcrumb app-breadcrumb px-4 py-2 m-0">
        {items.map((item, index) => {
          const isCurrent = index === items.length - 1;
          return (
            <li
              className={`breadcrumb-item${isCurrent ? ' active' : ''}`}
              key={`${item.label}-${index}`}
              aria-current={isCurrent ? 'page' : undefined}
            >
              {!isCurrent && item.href ? <a href={item.href}>{item.label}</a> : item.label}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
