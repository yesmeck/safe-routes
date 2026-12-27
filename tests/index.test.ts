import { expect, test, vi } from 'vitest';
import { $params, $path } from '../src';
import * as basename from '../src/basename.ts';

vi.mock(import('../src/basename.ts'));

vi.mocked(basename.resolveBasename).mockReturnValue('');

test('$path', () => {
  expect($path('/posts')).toBe('/posts');
});

test('$path + params', () => {
  expect($path('/posts/:id', { id: 1 })).toBe('/posts/1');
});

test('$path encodes named parameters as individual path segments', () => {
  expect($path('/bands/:id', { id: 'AC/DC' })).toBe('/bands/AC%2FDC');
  expect($path('/bands/:id', { id: 'C#' }, { tab: 'songs' })).toBe(
    '/bands/C%23?tab=songs',
  );
  expect($path('/posts/:id.json', { id: 'a b?' })).toBe('/posts/a%20b%3F.json');
  expect($path('/posts/:id?', { id: 'a%20b' })).toBe('/posts/a%2520b');
  expect($path('/users/:id', { id: 'a+b@example.com' })).toBe('/users/a+b@example.com');
  expect($path('/files/*', { '*': 'a/b' })).toBe('/files/a/b');
});

test('$path + params + escape periods', () => {
  expect($path('/posts/:id.json', { id: 1 })).toBe('/posts/1.json');
});

test('$path + query', () => {
  expect($path('/posts', { order: 'desc' })).toBe('/posts?order=desc');
});

test('$path + array query', () => {
  expect(
    $path('/posts/delete', [
      ['id', '1'],
      ['id', '2'],
    ]),
  ).toBe('/posts/delete?id=1&id=2');
});

test('$path + params + query', () => {
  expect($path('/posts/:id', { id: 1 }, { raw: 'true' })).toBe(
    '/posts/1?raw=true',
  );
});

test('$path + optional route fragment', () => {
  expect($path('/:lang?/about', {})).toBe('/about');
  expect($path('/:lang?/about', { lang: undefined })).toBe('/about');
  expect($path('/:lang?/about', { lang: 'en' })).toBe('/en/about');
});

test('$path + catch all route', () => {
  expect($path("/sign-in/*", { "*": "admin" })).toBe("/sign-in/admin");
  expect($path("/sign-in/*")).toBe("/sign-in");
  expect($path("/sign-in/*", { "*": "" })).toBe("/sign-in/");
});

test('optional segment', () => {
  expect($path('/tree?/:tree?', { tree: 'main' })).toBe('/tree/main');
});

test('$params', () => {
  expect($params('/posts/:id', { id: '1' })).toStrictEqual({ id: '1' });
});

test('basename', async () => {
  vi.mocked(basename.resolveBasename).mockReturnValue('/blog');

  expect($path('/posts')).toBe("/blog/posts");
});

test('root basename', async () => {
  vi.mocked(basename.resolveBasename).mockReturnValue('/');

  expect($path('/posts')).toBe('/posts');
});

test('basename with trailing slash', async () => {
  vi.mocked(basename.resolveBasename).mockReturnValue('/blog/');

  expect($path('/posts')).toBe('/blog/posts');
});
