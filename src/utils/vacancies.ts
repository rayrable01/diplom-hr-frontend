import type { Vacancy, VacancyFilters } from '@/types/vacancies';

export const filterVacancies = (
  vacancies: Vacancy[],
  filter: VacancyFilters,
  favorites: Set<string>,
  applied: Set<string>,
) => {
  const terms = filter.search.toLowerCase().split(/\s+/);

  const matching = vacancies.filter((vacancy) => {
    if (filter.city && filter.city !== vacancy.city) return false;
    if (filter.format && filter.format !== vacancy.format) return false;
    if (filter.experience && vacancy.requiredExperienceInYears > Number(filter.experience))
      return false;
    if (filter.salary && (vacancy.salaryMax || vacancy.salaryMin) < Number(filter.salary))
      return false;

    const text = [vacancy.title, vacancy.company, vacancy.description, ...vacancy.requiredSkills]
      .join(' ')
      .toLowerCase();

    return terms.every((term) => text.includes(term));
  });

  const visible = matching.filter(
    (vacancy) =>
      filter.tab === 'all' || (filter.tab === 'saved' ? favorites : applied).has(vacancy.id),
  );

  if (filter.sort === 'new')
    visible.sort(
      (firstVacancy, secondVacancy) =>
        Date.parse(secondVacancy.createdAt) - Date.parse(firstVacancy.createdAt),
    );

  if (filter.sort === 'salary')
    visible.sort(
      (firstVacancy, secondVacancy) =>
        (secondVacancy.salaryMax || secondVacancy.salaryMin) -
        (firstVacancy.salaryMax || firstVacancy.salaryMin),
    );

  return { matching, visible };
};
