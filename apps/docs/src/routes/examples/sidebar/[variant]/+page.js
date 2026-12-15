import { error } from '@sveltejs/kit';

const variants = ['app', 'docs'];

export const entries = () => variants.map((variant) => ({ variant }));
export const load = ({ params }) => {
  if (!variants.includes(params.variant)) error(404, 'Unknown sidebar example');
  return { variant: params.variant };
};
