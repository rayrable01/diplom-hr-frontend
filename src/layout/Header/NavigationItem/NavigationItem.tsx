import type { RouteConfig } from '@/routes/routes';
import type { FC } from 'react';
import { NavLink, useSearchParams } from 'react-router-dom';

import styles from './NavigationItem.module.css';

interface NavigationItemProps {
  route: RouteConfig;
}

export const NavigationItem: FC<NavigationItemProps> = ({ route }) => {
  const [searchParams] = useSearchParams();

  const vacancyId = searchParams.get('vacancy');

  const preserveVacancy =
    vacancyId &&
    ['/recruiter/applications', '/recruiter/candidates', '/recruiter/analytic'].includes(
      route.path,
    );

  return (
    <li className={styles.routeItem}>
      <NavLink
        to={preserveVacancy ? `${route.path}?vacancy=${encodeURIComponent(vacancyId)}` : route.path}
      >
        <span>{route.title}</span>
      </NavLink>
    </li>
  );
};
