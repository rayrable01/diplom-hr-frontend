import type { AnchorHTMLAttributes } from 'react';
import { Link } from 'react-router-dom';
import clsx from 'clsx';
import styles from './LogoLink.module.css';

export interface LogoLinkProps extends Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'href'> {
  to?: string;
  className?: string;
  ariaLabel?: string;
}

export const LogoLink = ({
  to = '/vacancies',
  className,
  ariaLabel = 'Отбор — Главная страница вакансий',
  ...restProps
}: LogoLinkProps) => {
  return (
    <Link
      to={to}
      className={clsx(styles.logoLink, className)}
      aria-label={ariaLabel}
      {...restProps}
    >
      <span className={styles.mark} aria-hidden="true" />
      Отбор
    </Link>
  );
};

export default LogoLink;
