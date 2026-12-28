import type { FormEvent } from 'react';
import { useGetMeQuery, useUpdateMeMutation } from '@/api/auth';
import { date, initials, formText } from '@/utils/display';
import styles from '@/ui/Workspace/Workspace.module.css';

export const UserProfileCard = () => {
  const { data: user } = useGetMeQuery();
  const [saveProfile, profileState] = useUpdateMeMutation();

  const handleProfileChange = () => {
    if (profileState.isSuccess || profileState.isError) profileState.reset();
  };

  const handleSaveProfile = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (profileState.isLoading) return;

    const data = new FormData(event.currentTarget);

    void saveProfile({
      fullName: formText(data, 'fullName'),
      email: formText(data, 'email'),
      phone: formText(data, 'phone'),
      city: formText(data, 'city'),
      notifications: data.has('notifications'),
    });
  };

  if (!user) return null;

  return (
    <article className={styles.panel}>
      <form
        onChange={handleProfileChange}
        onSubmit={handleSaveProfile}
        aria-busy={profileState.isLoading}
      >
        <fieldset className={styles.form} disabled={profileState.isLoading}>
          <div className={styles.actions}>
            <span className={styles.avatar}>{initials(user.fullName)}</span>
            <div>
              <h2>{user.fullName}</h2>
              <span className={styles.sub}>
                {user.role === 'hr' ? 'Рекрутер' : 'Соискатель'} · На платформе с{' '}
                {date(user.createdAt)}
              </span>
            </div>
          </div>

          <div className={styles.grid}>
            <label className={styles.field}>
              Имя и фамилия
              <input name="fullName" defaultValue={user.fullName} required pattern=".*\S.*" />
            </label>

            <label className={styles.field}>
              Электронная почта
              <input type="email" name="email" defaultValue={user.email} required />
            </label>

            <label className={styles.field}>
              Телефон
              <input type="tel" name="phone" defaultValue={user.phone} />
            </label>

            <label className={styles.field}>
              Город
              <input name="city" defaultValue={user.city} />
            </label>
          </div>

          <label>
            <input
              type="checkbox"
              name="notifications"
              defaultChecked={user.notifications ?? true}
            />{' '}
            Уведомлять об изменениях в откликах
          </label>

          <div className={styles.actions}>
            <button disabled={profileState.isLoading} className={styles.primary}>
              Сохранить изменения
            </button>
            {profileState.isSuccess ? (
              <span className={styles.success} role="status">
                Изменения сохранены
              </span>
            ) : null}
            {profileState.isError ? (
              <span className={styles.error} role="alert">
                Проверьте имя и почту. Возможно, этот адрес уже занят.
              </span>
            ) : null}
          </div>
        </fieldset>
      </form>
    </article>
  );
};
