import type { RouteConfig } from '@/routes/routes';
import type { FC } from 'react';
import { NavLink, useSearchParams } from 'react-router-dom';

import styles from './NavigationItem.module.css';

interface NavigationItemProps {
  route: RouteConfig;
}

export const NavigationItem: FC<NavigationItemProps> = ({ route }) => {
  const [params] = useSearchParams();
  const vacancy = params.get('vacancy');
  return (
    <li className={styles.routeItem}>
      <NavLink
        to={
          route.path +
          (vacancy && route.role === 'hr' ? '?vacancy=' + encodeURIComponent(vacancy) : '')
        }
      >
        <span>{route.title}</span>
      </NavLink>
    </li>
  );
};
