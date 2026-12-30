export type PublicNavChild = {
  id: number;
  label: string;
  href: string;
  openInNewTab: boolean;
};

export type PublicNavLinkItem = {
  id: number;
  type: "link";
  label: string;
  href: string;
  openInNewTab: boolean;
};

export type PublicNavDropdownItem = {
  id: number;
  type: "dropdown";
  label: string;
  children: PublicNavChild[];
};

export type PublicNavItem = PublicNavLinkItem | PublicNavDropdownItem;

export const DEFAULT_NAV_ITEMS: PublicNavItem[] = [];
