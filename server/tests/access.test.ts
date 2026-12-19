import { beforeAll, describe, expect, it } from 'vitest';
import { setupMockServer } from './mockServer.ts';
import { vacanciesMock } from '../data/vacancies.ts';
import { applicationSchema } from '../../src/types/applications.ts';
import { vacancySchema, vacancyResponseSchema } from '../../src/types/vacancies.ts';

const { request, login } = setupMockServer();
const sessions = { guest: '', candidate: '', hr: '', otherHr: '', otherCandidate: '' };
const resume = {
  title: 'Дизайнер',
  skills: ['Figma'],
  expectedSalary: null,
  education: '',
  experienceYears: 2,
  about: '',
};
const form = { answers: ['', '', ''], coverLetter: 'Письмо' };
const vacancy = { ...vacanciesMock[0], requiredExperienceYears: 2 };

beforeAll(async () => {
  sessions.candidate = await login('candidate@example.com');
  sessions.hr = await login('hr@example.com');
  for (const role of ['hr', 'candidate']) {
    const email = 'another-' + role + '@example.com';
    const response = await request('/register', '', 'POST', {
      role,
      email,
      fullName: 'Новый пользователь',
      password: 'demo123',
    });
    expect(response.status).toBe(201);
    sessions[role === 'hr' ? 'otherHr' : 'otherCandidate'] = await login(email);
  }
});

const candidateOnly = [
  ['GET', '/resumes/my'],
  ['PUT', '/resumes/my', resume],
  ['GET', '/applications/my'],
  ['POST', '/vacancies/1/apply', form],
] as const;
const ownerOnly = [
  ['GET', '/vacancies/1/applications'],
  ['GET', '/vacancies/1/scores'],
  ['POST', '/vacancies/1/score-all', { weights: [100, 0, 0] }],
  ['DELETE', '/vacancies/1'],
] as const;
const statusChange = ['PATCH', '/applications/1/status', { status: 'offer' }] as const;
const hrOnly = [...ownerOnly, statusChange, ['POST', '/vacancies', vacancy]] as const;

describe('Ограничения API', () => {
  it.each(['guest', 'hr'] as const)('%s не имеет доступа к данным кандидата', async (role) => {
    for (const [method, path, body] of candidateOnly) {
      expect((await request(path, sessions[role], method, body)).status, method + ' ' + path).toBe(
        403,
      );
    }
  });
  it.each(['guest', 'candidate'] as const)('%s не имеет доступа к операциям HR', async (role) => {
    for (const [method, path, body] of hrOnly) {
      expect((await request(path, sessions[role], method, body)).status, method + ' ' + path).toBe(
        403,
      );
    }
  });
  it('чужой HR не видит отклики, оценки и счётчики, не меняет этапы и вакансию', async () => {
    const { otherHr, hr } = sessions;
    const snapshot = async () =>
      Promise.all(
        ['/vacancies', '/vacancies/1/applications', '/vacancies/1/scores'].map(async (path) =>
          (await request(path, hr)).json(),
        ),
      );
    const before = await snapshot();
    for (const [method, path, body] of ownerOnly) {
      expect((await request(path, otherHr, method, body)).status, method + ' ' + path).toBe(404);
    }
    const [method, path, body] = statusChange;
    expect((await request(path, otherHr, method, body)).status).toBe(400);
    expect(await snapshot()).toEqual(before);
    for (const cookie of ['', sessions.candidate, otherHr]) {
      const list = vacancyResponseSchema.parse(await (await request('/vacancies', cookie)).json());
      expect(list.find((item) => item.id === '1')).not.toHaveProperty('applicationsCount');
    }
  });
  it('изолирует резюме и отклики двух кандидатов и разрешает действия владельцу', async () => {
    const { candidate, otherCandidate, hr } = sessions;
    const published = await request('/vacancies', hr, 'POST', vacancy);
    expect(published.status).toBe(201);
    const url = '/vacancies/' + vacancySchema.parse(await published.json()).id;
    expect((await request('/resumes/my', candidate)).status).toBe(200);
    expect(await (await request('/resumes/my', otherCandidate)).json()).toBeNull();
    expect((await request('/resumes/my', otherCandidate, 'PUT', resume)).status).toBe(200);
    expect(await (await request('/resumes/my', candidate)).json()).not.toMatchObject(resume);
    const applied = await request(url + '/apply', otherCandidate, 'POST', form);
    expect(applied.status).toBe(201);
    const application = applicationSchema.parse(await applied.json());
    expect(await (await request('/applications/my', candidate)).json()).toEqual([]);
    expect(await (await request('/applications/my', otherCandidate)).json()).toEqual([application]);
    expect(await (await request(url + '/applications', hr)).json()).toEqual([application]);
    expect((await request(url + '/score-all', hr, 'POST', {})).status).toBe(200);
    expect(await (await request(url + '/scores', hr)).json()).toHaveLength(1);
    expect(
      (
        await request('/applications/' + application.id + '/status', hr, 'PATCH', {
          status: 'interview',
        })
      ).status,
    ).toBe(200);
    expect((await request(url, hr, 'DELETE')).status).toBe(200);
  });
});
