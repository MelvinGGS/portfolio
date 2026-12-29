import React, { useState } from 'react';
import { formatQ } from '../utils/format';

const RANKING_DATA = [
  {
    rank: 1,
    id: 2,
    titulo: 'Cien años de soledad',
    coleccion: 'Realismo Mágico · Edición Aniversario',
    autor: 'Gabriel García Márquez',
    unidades: 32,
    recaudado: 5920.0,
    pct: 91.4,
    img: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCJR8mE2cxHeDNbI2_-3z3fjskbmw9AxP_lywQs7PeevaTJV6jcpM-g-5kP9sN1J0lLsrbVfkUuHaqxQpKDX5InZQgKoT5KLPKrwSpDsT1YhgvDeUYKApOvV8mAlDfX1NVe9vTbBc81GilnCiZckP9yv1TIqVXdpmd3Fek2ln9gIHsansVCdrksGa-AoKHY3FOZ066qeIiroaLRH8D3rfHao0Frnj0NJfvIyLuY0utovt3pSXBJ20Fv0w',
    thumb: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCF38Y9c7IBjZwTptjEYIJk9YbawpOXLFD8W9joE2rsG2-sJO4GEeA2nNyQyjLb6l0USeI0Dnef1za0o1NOuvchBDJnj5tN9bpuNrbmAocRz6CWja2nPxhDn3J-b92iTPKD86qzdlpLYIz8s0RC4LmRVH86WV4ANpZBDk4BauBGiobaZTDz6ay99FCqz-ifZKL788JUKMwnjyWlApMfphx4qfriWfkamRSFNZIXT1O7oecHMslmiC8tCA',
    icon: 'auto_stories',
    gradiente: 'from-primary-container to-primary',
  },
  {
    rank: 2,
    id: 6,
    titulo: 'Ficciones',
    coleccion: 'Narrativa Filosófica · Emecé',
    autor: 'Jorge Luis Borges',
    unidades: 26,
    recaudado: 3640.0,
    pct: 74.2,
    img: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBdD1nbrv5GGij3g00Z7bX310t8lhd9zvzOUEWX00FJ5Y0A9ZKgXrNrEbWwbTx6aW3K6Tblv0grvAdXT1mkxb5ne5QKLJOmRUpwA0ypqcGUywR9aUc48f6ZPjqF59SOXYYEjRr5vkRrfcnKC6rurAr_VksMbbWEQK94cYoDKVMOpLdA0-Ngd9uXzk6h4oP4wTA6bmElRI-TbhKomKTpcHbKJFjSqyB100N5L5TYNvx9wLmVp_oePWBmwQ',
    thumb: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDuBbssWNOA2n5fNxDcqBG3sbqbr5RjQN8mT5PRndu0d2EYI2ZvDTiJKxUSDz804VbluoTQLXm6CmkMzNEfUOZ44X6_LBicTM0MZMQqh1KW_q1ZUN0ich61um2cPsU2KfuSsh9Em-nPHmrzKPIhWASsdAEjf0Ac2YIVbiQIxmPs5xW0_634rpZLe7kekPbIptz0bv3VcBtZ69lXCHTnhg1ctMENa72y4yyAcATnGqd7jVBWBlzmJ_UccQ',
    icon: 'psychology',
    gradiente: 'from-primary to-primary-container',
  },
  {
    rank: 3,
    id: 5,
    titulo: 'El Señor Presidente',
    coleccion: 'Literatura Nacional · Clásicos Usac',
    autor: 'Miguel Ángel Asturias',
    unidades: 24,
    recaudado: 3840.0,
    pct: 68.5,
    img: 'https://lh3.googleusercontent.com/aida-public/AB6AXuAWioAXkPvmUAmuKn4O6V0JzWFOuSXxWmBXPxh_qGtBazfk7SqC_5OZXOnLF01lhx7PSb3OwpSltFn9kMecSj6vgnPB-rtSbCNEvD0mzlEagYGixHF0cIpeaCKZojSWaSIi2Mx69apnvl9CbZxF8bxXxt6ZZ2Gy2F1qIjF3wsKa7kZOIz9yxvtDHkJ8byuPuXOwdgKhXL4Rb3iafuGI4NzGOapKO7fC5kxappZGHgmoXWtFIc9_vpf0zA',
    thumb: 'https://lh3.googleusercontent.com/aida-public/AB6AXuC_uyKFGXXKAPGrpZc7cNETILiFmFwSLCE5jkTkwsrpBgRjhcxpMy90uvZ4VAdcEXNbE5ZWtrRmsg844r8wJk1lqvofwf89KuracME1CpDl67pzayr9Rdj5tmk21qVPhcL0bgLz9uVr0xXdemwWPGBU-9ZUDKBWrC1bDprM33bRQPuQDZDFFw4V8DjWvYXXfbZZ3SjiajGg61odqiB7eZRVWFrpXNfpc_kTmr4hbDot-TCggl690lrjag',
    icon: 'school',
    gradiente: 'from-secondary to-secondary-container',
  },
  {
    rank: 4,
    id: 3,
    titulo: 'Clean Code: Manual de desarrollo ágil',
    coleccion: 'Ingeniería del Software · Pearson',
    autor: 'Robert C. Martin',
    unidades: 21,
    recaudado: 5775.0,
    pct: 60.0,
    icon: 'terminal',
    gradiente: 'from-primary to-primary-container',
  },
  {
    rank: 5,
    id: 9,
    titulo: 'Rayuela',
    coleccion: 'Vanguardia Hispánica · Alfaguara',
    autor: 'Julio Cortázar',
    unidades: 19,
    recaudado: 2945.0,
    pct: 54.2,
    icon: 'menu_book',
    gradiente: 'from-[#7e5700] to-[#3a2700]',
  },
  {
    rank: 6,
    id: 10,
    titulo: 'The Pragmatic Programmer',
    coleccion: 'Pragmatic Bookshelf · 20th Anniv.',
    autor: 'David Thomas & Andrew Hunt',
    unidades: 17,
    recaudado: 5440.0,
    pct: 48.5,
    icon: 'code',
    gradiente: 'from-primary-container to-primary',
  },
  {
    rank: 7,
    id: 8,
    titulo: 'Pedro Páramo',
    coleccion: 'Fondo de Cultura Económica',
    autor: 'Juan Rulfo',
    unidades: 16,
    recaudado: 2080.0,
    pct: 45.7,
    icon: 'history_edu',
    gradiente: 'from-[#3D3A37] to-[#1C1A18]',
  },
  {
    rank: 8,
    id: 21,
    titulo: 'Popol Vuh (Edición Crítica)',
    coleccion: 'Cosmogonía Maya · Letras Mayas',
    autor: "Anónimo K'iche' / Sam Colop",
    unidades: 15,
    recaudado: 2250.0,
    pct: 42.8,
    icon: 'public',
    gradiente: 'from-[#805B10] to-[#3B2803]',
  },
  {
    rank: 9,
    id: 22,
    titulo: 'Estructuras de Datos y Algoritmos',
    coleccion: 'Texto Académico · McGraw-Hill',
    autor: 'Mark Allen Weiss',
    unidades: 12,
    recaudado: 3960.0,
    pct: 34.3,
    icon: 'psychology',
    gradiente: 'from-[#1C2C3F] to-[#0A1522]',
  },
  {
    rank: 10,
    id: 13,
    titulo: 'Clean Architecture',
    coleccion: 'Serie Robert C. Martin · Pearson',
    autor: 'Robert C. Martin',
    unidades: 10,
    recaudado: 3200.0,
    pct: 28.6,
    icon: 'terminal',
    gradiente: 'from-primary-container to-surface-tint',
  },
];

export default function MasVendidos() {
  const [topLimit, setTopLimit] = useState(5);

  const displayedList = RANKING_DATA.slice(0, topLimit);

  return (
    <div className="w-full flex-1 bg-background">
      <div className="max-w-7xl mx-auto px-margin-mobile sm:px-gutter lg:px-margin py-margin">
        <div className="flex flex-col w-full space-y-space-xl">
          {/* Header */}
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-space-md">
            <div>
              <div className="flex items-center gap-space-xs text-secondary mb-1">
                <span
                  className="material-symbols-outlined text-[18px]"
                  style={{ fontVariationSettings: "'FILL' 1" }}
                >
                  donut_small
                </span>
                <span className="font-label-sm text-label-sm uppercase tracking-widest font-semibold">
                  Balance Mensual de Circulación
                </span>
              </div>
              <h1 className="font-headline-lg text-headline-lg text-primary tracking-tight">
                Libros Más Vendidos
              </h1>
              <p className="font-body-md text-body-md text-on-surface-variant max-w-2xl mt-1">
                Ranking de ventas acumuladas y desempeño editorial de los últimos 30 días en
                Librería AYD.
              </p>
            </div>

            {/* Toggle Top 5 / Top 10 */}
            <div className="flex items-center bg-surface-container p-1 rounded-xl shadow-xs self-start md:self-auto">
              <button
                type="button"
                onClick={() => setTopLimit(5)}
                className={`px-3 py-1.5 rounded-lg font-label-md text-label-md flex items-center gap-1.5 transition-all ${
                  topLimit === 5
                    ? 'bg-primary text-on-primary shadow-xs font-semibold'
                    : 'text-on-surface-variant hover:text-on-surface'
                }`}
              >
                <span
                  className="material-symbols-outlined text-[16px]"
                  style={{ fontVariationSettings: "'FILL' 1" }}
                >
                  star
                </span>
                <span>Top 5</span>
              </button>
              <button
                type="button"
                onClick={() => setTopLimit(10)}
                className={`px-3 py-1.5 rounded-lg font-label-md text-label-md flex items-center gap-1.5 transition-all ${
                  topLimit === 10
                    ? 'bg-primary text-on-primary shadow-xs font-semibold'
                    : 'text-on-surface-variant hover:text-on-surface'
                }`}
              >
                <span className="material-symbols-outlined text-[16px]">view_list</span>
                <span>Top 10</span>
              </button>
            </div>
          </div>

          {/* El Podio de Lectura */}
          <section>
            <div className="flex items-center justify-between mb-space-md">
              <h2 className="font-headline-sm text-headline-sm text-on-surface flex items-center gap-space-sm">
                <span>El Podio de Lectura</span>
                <span className="font-label-sm text-label-sm text-secondary bg-secondary-fixed/30 px-2 py-0.5 rounded-full font-normal">
                  Edición Guatemalteca
                </span>
              </h2>
              <span className="font-body-sm text-body-sm text-on-surface-variant hidden sm:inline">
                Calculado por volumen y recaudación
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-space-md items-end pt-8">
              {/* 2do Lugar (Izquierda - Plata) */}
              <article className="order-2 md:order-1 flex flex-col items-center bg-surface-container-lowest rounded-xl p-space-md shadow-sm relative group hover:shadow-md transition-all">
                <div className="absolute -top-5 flex items-center justify-center w-10 h-10 rounded-full bg-surface-container-high text-outline shadow-sm">
                  <span
                    className="material-symbols-outlined text-[24px]"
                    style={{ fontVariationSettings: "'FILL' 1" }}
                  >
                    military_tech
                  </span>
                </div>
                <span className="font-label-sm text-label-sm uppercase tracking-wider text-outline mt-space-sm mb-space-xs font-semibold">
                  2.º Lugar · Plata
                </span>
                <div className="w-36 h-52 relative rounded-lg overflow-hidden shadow-sm mb-space-md group-hover:-translate-y-1 transition-transform bg-[#102A43]">
                  <img
                    className="w-full h-full object-cover"
                    alt="Ficciones"
                    src={RANKING_DATA[1].img}
                    onError={(e) => {
                      e.target.style.display = 'none';
                    }}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-primary/70 via-transparent to-transparent"></div>
                  <span className="absolute bottom-2 left-2 font-label-sm text-label-sm text-on-primary bg-primary/80 px-2 py-0.5 rounded-full backdrop-blur-sm">
                    26 vendidos
                  </span>
                </div>
                <h3 className="font-headline-sm text-headline-sm text-on-surface text-center line-clamp-1">
                  Ficciones
                </h3>
                <p className="font-body-md text-body-md text-on-surface-variant mb-space-sm">
                  Jorge Luis Borges
                </p>
                <div className="w-full bg-surface-container rounded-lg p-space-sm flex items-center justify-between font-label-md text-label-md">
                  <span className="text-on-surface-variant">Recaudado:</span>
                  <span className="font-price-sm text-price-sm text-primary">Q 3,640.00</span>
                </div>
              </article>

              {/* 1er Lugar (Centro - Oro Prominente) */}
              <article className="order-1 md:order-2 flex flex-col items-center bg-surface-container-lowest rounded-xl p-space-lg shadow-md relative -translate-y-2 group hover:shadow-xl transition-all">
                <div className="absolute -top-7 flex items-center justify-center w-14 h-14 rounded-full bg-secondary-container text-on-secondary-container shadow-md">
                  <span
                    className="material-symbols-outlined text-[32px]"
                    style={{ fontVariationSettings: "'FILL' 1" }}
                  >
                    trophy
                  </span>
                </div>
                <span className="font-label-md text-label-md uppercase tracking-wider text-secondary mt-space-md mb-space-xs font-semibold">
                  1.º Absoluto · Corona de Oro
                </span>
                <div className="w-44 h-64 relative rounded-lg overflow-hidden shadow-md mb-space-md group-hover:-translate-y-1.5 transition-transform bg-[#1e3a5f]">
                  <img
                    className="w-full h-full object-cover"
                    alt="Cien años de soledad"
                    src={RANKING_DATA[0].img}
                    onError={(e) => {
                      e.target.style.display = 'none';
                    }}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-primary-container/80 via-transparent to-transparent"></div>
                  <span className="absolute bottom-2 left-2 font-label-md text-label-md text-on-primary bg-secondary/90 px-2.5 py-0.5 rounded-full font-semibold backdrop-blur-sm shadow-sm">
                    32 unidades
                  </span>
                </div>
                <h3 className="font-headline-md text-headline-md text-on-surface text-center">
                  Cien años de soledad
                </h3>
                <p className="font-body-lg text-body-lg text-on-surface-variant mb-space-sm">
                  Gabriel García Márquez
                </p>
                <div className="w-full bg-secondary-fixed/20 rounded-lg p-space-sm flex items-center justify-between font-label-md text-label-md">
                  <span className="text-secondary font-medium">Volumen Total:</span>
                  <span className="font-price-lg text-price-lg text-secondary">Q 5,920.00</span>
                </div>
              </article>

              {/* 3er Lugar (Derecha - Bronce) */}
              <article className="order-3 flex flex-col items-center bg-surface-container-lowest rounded-xl p-space-md shadow-sm relative group hover:shadow-md transition-all">
                <div className="absolute -top-5 flex items-center justify-center w-10 h-10 rounded-full bg-secondary-fixed text-on-secondary-container shadow-sm">
                  <span
                    className="material-symbols-outlined text-[24px]"
                    style={{ fontVariationSettings: "'FILL' 1" }}
                  >
                    workspace_premium
                  </span>
                </div>
                <span className="font-label-sm text-label-sm uppercase tracking-wider text-secondary-container mt-space-sm mb-space-xs font-semibold">
                  3.º Lugar · Bronce
                </span>
                <div className="w-36 h-52 relative rounded-lg overflow-hidden shadow-sm mb-space-md group-hover:-translate-y-1 transition-transform bg-[#6e1828]">
                  <img
                    className="w-full h-full object-cover"
                    alt="El Señor Presidente"
                    src={RANKING_DATA[2].img}
                    onError={(e) => {
                      e.target.style.display = 'none';
                    }}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-primary/70 via-transparent to-transparent"></div>
                  <span className="absolute bottom-2 left-2 font-label-sm text-label-sm text-on-primary bg-primary/80 px-2 py-0.5 rounded-full backdrop-blur-sm">
                    24 vendidos
                  </span>
                </div>
                <h3 className="font-headline-sm text-headline-sm text-on-surface text-center line-clamp-1">
                  El Señor Presidente
                </h3>
                <p className="font-body-md text-body-md text-on-surface-variant mb-space-sm">
                  Miguel Ángel Asturias
                </p>
                <div className="w-full bg-surface-container rounded-lg p-space-sm flex items-center justify-between font-label-md text-label-md">
                  <span className="text-on-surface-variant">Recaudado:</span>
                  <span className="font-price-sm text-price-sm text-primary">Q 3,840.00</span>
                </div>
              </article>
            </div>
          </section>

          {/* Curva Comparativa de Demanda */}
          <section className="bg-surface-container-lowest rounded-xl p-space-lg shadow-sm">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-space-sm mb-space-lg">
              <div>
                <h2 className="font-headline-sm text-headline-sm text-on-surface">
                  Curva Comparativa de Demanda
                </h2>
                <p className="font-body-sm text-body-sm text-on-surface-variant">
                  Volumen de unidades transferidas (Base máxima: 35 unidades registradas)
                </p>
              </div>
              <div className="flex items-center gap-space-md font-label-sm text-label-sm text-on-surface-variant">
                <div className="flex items-center gap-1.5">
                  <span className="w-3 h-3 rounded-full bg-secondary"></span>
                  <span>Líder indiscutido</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="w-3 h-3 rounded-full bg-primary-container"></span>
                  <span>Catálogo regular</span>
                </div>
              </div>
            </div>

            {/* Horizontal Demand Bars */}
            <div className="space-y-space-md">
              {displayedList.map((item) => (
                <div key={item.rank} className="space-y-1">
                  <div className="flex justify-between font-label-md text-label-md text-on-surface">
                    <span className="flex items-center gap-2">
                      <span
                        className={`w-5 font-bold ${
                          item.rank === 1 ? 'text-secondary' : 'text-outline'
                        }`}
                      >
                        {item.rank}
                      </span>
                      <span className={item.rank === 1 ? 'font-semibold' : ''}>{item.titulo}</span>
                    </span>
                    <span
                      className={
                        item.rank === 1
                          ? 'font-price-sm text-price-sm text-secondary'
                          : 'font-body-md text-body-md text-on-surface-variant'
                      }
                    >
                      {item.unidades} unidades ({formatQ(item.recaudado)})
                    </span>
                  </div>
                  <div className="h-6 w-full bg-surface-container rounded-full overflow-hidden p-0.5">
                    <div
                      className={`h-full rounded-full flex items-center justify-end px-2 transition-all duration-700 ${
                        item.rank === 1 ? 'bg-secondary' : 'bg-primary-container'
                      }`}
                      style={{ width: `${item.pct}%` }}
                    >
                      <span
                        className={`text-[10px] tracking-tight ${
                          item.rank === 1
                            ? 'text-on-secondary font-bold'
                            : 'text-on-primary font-medium'
                        }`}
                      >
                        Q {Math.round(item.recaudado).toLocaleString()}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Desglose Detallado de Ventas Table */}
          <section className="bg-surface-container-lowest rounded-xl shadow-sm overflow-hidden">
            <div className="p-space-md sm:p-space-lg flex flex-col sm:flex-row items-start sm:items-center justify-between gap-space-sm bg-surface-container-low">
              <div>
                <h2 className="font-headline-sm text-headline-sm text-on-surface">
                  Desglose Detallado de Ventas
                </h2>
                <p className="font-body-sm text-body-sm text-on-surface-variant">
                  Consolidado general de inventario saliente y facturación en Quetzales (Q)
                </p>
              </div>
              <div className="text-right">
                <span className="font-label-sm text-label-sm uppercase tracking-wider text-outline font-semibold">
                  Recaudación Total Top 10
                </span>
                <p className="font-headline-sm text-headline-sm text-primary font-bold">
                  Q 34,745.00
                </p>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-surface-container-high text-on-surface-variant font-label-sm text-label-sm uppercase tracking-wider">
                    <th className="py-3 px-4 w-14 text-center">#</th>
                    <th className="py-3 px-4 w-16">Portada</th>
                    <th className="py-3 px-6">Título y Colección</th>
                    <th className="py-3 px-4">Autor</th>
                    <th className="py-3 px-4 text-center">Unidades</th>
                    <th className="py-3 px-6 text-right">Ingresos Generados</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-surface-container-high/40 font-body-md text-body-md">
                  {displayedList.map((item) => (
                    <tr
                      key={item.rank}
                      className={`transition-colors ${
                        item.rank === 1
                          ? 'hover:bg-secondary-fixed/10'
                          : 'hover:bg-surface-container'
                      }`}
                    >
                      <td className="py-3 px-4 text-center">
                        {item.rank === 1 ? (
                          <span className="inline-flex items-center justify-center w-7 h-7 rounded-full bg-secondary-container text-on-secondary-container font-bold text-label-sm">
                            1
                          </span>
                        ) : item.rank === 2 ? (
                          <span className="inline-flex items-center justify-center w-7 h-7 rounded-full bg-surface-container-high text-outline font-bold text-label-sm">
                            2
                          </span>
                        ) : item.rank === 3 ? (
                          <span className="inline-flex items-center justify-center w-7 h-7 rounded-full bg-secondary-fixed/50 text-on-secondary-container font-bold text-label-sm">
                            3
                          </span>
                        ) : (
                          <span className="font-label-md text-label-md text-outline">
                            {item.rank}
                          </span>
                        )}
                      </td>

                      <td className="py-3 px-4">
                        {item.thumb ? (
                          <div className="w-10 h-14 rounded overflow-hidden shadow-xs bg-surface-container">
                            <img
                              className="w-full h-full object-cover"
                              alt={item.titulo}
                              src={item.thumb}
                              onError={(e) => {
                                e.target.style.display = 'none';
                              }}
                            />
                          </div>
                        ) : (
                          <div className="w-10 h-14 rounded overflow-hidden shadow-xs bg-surface-container flex items-center justify-center">
                            <span className="material-symbols-outlined text-[20px] text-outline">
                              {item.icon || 'menu_book'}
                            </span>
                          </div>
                        )}
                      </td>

                      <td className="py-3 px-6">
                        <div className="font-headline-sm text-title-md text-on-surface font-semibold">
                          {item.titulo}
                        </div>
                        <div className="font-body-sm text-body-sm text-on-surface-variant">
                          {item.coleccion}
                        </div>
                      </td>

                      <td className="py-3 px-4 text-on-surface whitespace-nowrap">{item.autor}</td>

                      <td className="py-3 px-4 text-center">
                        <span
                          className={`px-2.5 py-1 rounded-full font-title-md text-body-sm ${
                            item.rank === 1
                              ? 'bg-secondary-fixed text-on-secondary-fixed font-semibold'
                              : 'bg-surface-container-high text-on-surface'
                          }`}
                        >
                          {item.unidades} uds
                        </span>
                      </td>

                      <td
                        className={`py-3 px-6 text-right font-price-sm text-price-sm ${
                          item.rank === 1 ? 'text-secondary font-bold' : 'text-primary'
                        }`}
                      >
                        {formatQ(item.recaudado)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
