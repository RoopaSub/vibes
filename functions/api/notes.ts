import { saveComment, type Env } from '../../server/lib';

// A private note to Roopa. It never appears on the site.
export const onRequestPost: PagesFunction<Env> = ({ env, request }) => saveComment(env, request, null);
