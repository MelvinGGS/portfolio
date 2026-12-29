export function formatQ(amount) {
  const num = Number(amount) || 0;
  return `Q ${num.toFixed(2)}`;
}

export function getCoverPalette(titulo = '') {
  const palettes = [
    { bg: 'from-[#022448] to-[#1e3a5f]', text: 'text-[#d5e3ff]', accent: 'text-[#fdc668]' },
    { bg: 'from-[#1e3a5f] to-[#2d486d]', text: 'text-[#ffffff]', accent: 'text-[#ffdead]' },
    { bg: 'from-[#500014] to-[#6e1828]', text: 'text-[#ffdadb]', accent: 'text-[#f5808c]' },
    { bg: 'from-[#7e5700] to-[#9c6d00]', text: 'text-[#fff4e0]', accent: 'text-[#ffffff]' },
    { bg: 'from-[#19324d] to-[#022448]', text: 'text-[#8aa4cf]', accent: 'text-[#f4bd61]' },
    { bg: 'from-[#31302d] to-[#1c1c19]', text: 'text-[#f3f0eb]', accent: 'text-[#fdc668]' },
    { bg: 'from-[#281900] to-[#604100]', text: 'text-[#ffdead]', accent: 'text-[#ffffff]' },
    { bg: 'from-[#455f87] to-[#1e3a5f]', text: 'text-[#d5e3ff]', accent: 'text-[#ffdad6]' },
  ];

  let hash = 0;
  for (let i = 0; i < titulo.length; i++) {
    hash = (hash << 5) - hash + titulo.charCodeAt(i);
    hash |= 0;
  }
  const index = Math.abs(hash) % palettes.length;
  return palettes[index];
}

export function getInitials(titulo = '') {
  const words = titulo.trim().split(/\s+/).filter(w => w.length > 2);
  if (words.length === 0) return 'L';
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return (words[0][0] + words[1][0]).toUpperCase();
}
