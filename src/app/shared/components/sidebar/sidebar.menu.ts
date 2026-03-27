export interface SidebarItem {
  label: string;
  icon: string;
  route: string;
}

export const SIDEBAR_MENU: SidebarItem[] = [
  {
    label: 'Dashboard',
    icon: '📊',
    route: '/dashboard',
  },
  {
    label: 'Habits',
    icon: '🔥',
    route: '/habits',
  },
  {
    label: 'Tasks',
    icon: '✅',
    route: '/tasks',
  },
  {
    label: 'Journal',
    icon: '📓',
    route: '/journal',
  },
];
