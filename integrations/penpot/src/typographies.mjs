const capitalize = (value) => value[0].toUpperCase() + value.slice(1);
const weightName = (weight) => (weight === 'normal' ? 'Regular' : capitalize(weight));
const matchKey = ({ path, name }) => `${path}/${name}`.replace(/\s*\/\s*/g, '/');

const style = (path, name, { $value }) => {
  const fontSize = Number.parseFloat($value.fontSize);
  const fontFamily = $value.fontFamily.split(',')[0].replaceAll("'", '');
  const lineHeight = Number.parseFloat($value.lineHeight) / ($value.lineHeight.endsWith('px') ? fontSize : 1);
  return {
    path,
    name,
    fontId: `gfont-${fontFamily.toLowerCase().replaceAll(' ', '-')}`,
    fontFamily,
    fontVariantId: $value.fontWeight === 400 ? 'regular' : `${$value.fontWeight}`,
    fontSize: `${fontSize}`,
    fontWeight: `${$value.fontWeight}`,
    fontStyle: 'normal',
    lineHeight: `${Number(lineHeight.toFixed(4))}`,
    letterSpacing: `${Number.parseFloat($value.letterSpacing)}`,
    textTransform: $value.textCase ?? 'none'
  };
};

export const buildTypographies = ({ typography }) => [
  ...Object.entries(typography.heading).map(([key, token]) => style('Semantic / Heading', key.toUpperCase(), token)),
  ...Object.entries(typography)
    .filter(([, token]) => '$value' in token)
    .map(([key, token]) => style('Semantic', capitalize(key), token)),
  ...['sans', 'mono'].flatMap((family) =>
    Object.entries(typography[family]).flatMap(([sizeKey, steps]) =>
      Object.entries(steps).map(([stepKey, token]) => {
        const path = `${capitalize(family)} / ${sizeKey.split('-')[1]}`;
        const [, weight, variant] = stepKey.split('-');
        return variant ? style(`${path} / ${weightName(weight)}`, capitalize(variant), token) : style(path, weightName(weight), token);
      })
    )
  )
];

export const diffTypographies = (remote = {}, target) => {
  const existing = new Map(Object.values(remote).map((typography) => [matchKey(typography), typography]));
  return target.flatMap((typography) => {
    const current = existing.get(matchKey(typography));
    if (!current) return [{ type: 'add-typography', typography: { id: crypto.randomUUID(), ...typography } }];
    const changed = Object.entries(typography).some(([key, value]) => key !== 'path' && `${current[key]}` !== value);
    return changed ? [{ type: 'mod-typography', typography: { ...typography, id: current.id, path: current.path } }] : [];
  });
};
