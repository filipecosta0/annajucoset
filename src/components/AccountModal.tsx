import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Heart, Package, ShoppingBag, User, X } from 'lucide-react';
import { formatBRL } from '../data/catalog';
import { PAYMENT_METHOD_LABELS } from '../lib/orders';
import { useCatalog } from '../context/CatalogContext';
import { useStore } from '../context/StoreContext';

export const AccountModal: React.FC = () => {
  const {
    isAccountOpen,
    setIsAccountOpen,
    favorites,
    toggleFavorite,
    addToCart,
    orders,
  } = useStore();
  const { products } = useCatalog();
  const [tab, setTab] = useState<'favorites' | 'orders'>('favorites');

  if (!isAccountOpen) return null;

  const favoriteProducts = products.filter((p) => favorites.includes(p.id));

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#2B2B2B]/40 p-4 backdrop-blur-sm animate-fade-in"
      onClick={() => setIsAccountOpen(false)}
    >
      <div
        className="w-full max-w-xl overflow-hidden rounded-[12px] border border-[#EAE6DF] bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-[#EAE6DF] bg-[#FAFAFA] px-6 py-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-full border border-[#C5A059]/40 bg-white text-[#C5A059]">
              <User className="h-4 w-4" />
            </div>
            <div>
              <h3 className="font-editorial text-xl font-medium text-[#2B2B2B]">
                Minha Conta Annaju
              </h3>
              <p className="text-[11px] text-[#6E6E6E]">
                Favoritos salvos e histórico de pedidos
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setIsAccountOpen(false)}
            aria-label="Fechar conta"
            className="rounded-full p-1.5 text-[#6E6E6E] hover:bg-white hover:text-[#2B2B2B] cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex border-b border-[#EAE6DF] px-6">
          <button
            type="button"
            onClick={() => setTab('favorites')}
            className={`flex items-center gap-2 border-b-2 px-4 py-3 text-xs font-semibold tracking-wider uppercase transition-colors cursor-pointer ${
              tab === 'favorites'
                ? 'border-[#C5A059] text-[#2B2B2B]'
                : 'border-transparent text-[#6E6E6E]'
            }`}
          >
            <Heart className="h-3.5 w-3.5" />
            Favoritos ({favoriteProducts.length})
          </button>
          <button
            type="button"
            onClick={() => setTab('orders')}
            className={`flex items-center gap-2 border-b-2 px-4 py-3 text-xs font-semibold tracking-wider uppercase transition-colors cursor-pointer ${
              tab === 'orders'
                ? 'border-[#C5A059] text-[#2B2B2B]'
                : 'border-transparent text-[#6E6E6E]'
            }`}
          >
            <Package className="h-3.5 w-3.5" />
            Meus Pedidos ({orders.length})
          </button>
        </div>

        <div className="max-h-[420px] overflow-y-auto p-6">
          {tab === 'favorites' ? (
            favoriteProducts.length === 0 ? (
              <div className="py-10 text-center">
                <Heart className="mx-auto mb-3 h-8 w-8 text-[#C5A059]/60" />
                <p className="font-editorial text-xl text-[#2B2B2B]">
                  Sua lista de desejos está vazia
                </p>
                <p className="mt-1 text-xs text-[#6E6E6E]">
                  Toque no coração das peças que você ama para salvá-las aqui.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {favoriteProducts.map((p) => (
                  <div
                    key={p.id}
                    className="flex items-center gap-3 rounded-[10px] border border-[#EAE6DF] bg-[#FAFAFA] p-2.5"
                  >
                    <Link
                      to={`/produto/${p.slug}`}
                      onClick={() => setIsAccountOpen(false)}
                      className="h-16 w-14 shrink-0 overflow-hidden rounded-[7px] bg-white"
                    >
                      <img
                        src={p.images[0]}
                        alt={p.name}
                        className="h-full w-full object-cover"
                      />
                    </Link>
                    <div className="min-w-0 flex-1">
                      <Link
                        to={`/produto/${p.slug}`}
                        onClick={() => setIsAccountOpen(false)}
                        className="font-editorial text-base font-medium text-[#2B2B2B] hover:text-[#C5A059]"
                      >
                        {p.name}
                      </Link>
                      <p className="text-xs font-semibold text-[#2B2B2B]">
                        {formatBRL(p.price)}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setIsAccountOpen(false);
                        addToCart(p, p.sizes[0], p.colors[0], 1, true);
                      }}
                      className="inline-flex items-center gap-1 rounded-[7px] bg-[#D91A1A] px-3 py-1.5 text-[11px] font-semibold text-white hover:bg-[#B81414] cursor-pointer"
                    >
                      <ShoppingBag className="h-3 w-3" />
                      Sacola
                    </button>
                    <button
                      type="button"
                      onClick={() => toggleFavorite(p.id)}
                      aria-label="Remover favorito"
                      className="p-1.5 text-[#6E6E6E] hover:text-[#D91A1A] cursor-pointer"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>
            )
          ) : orders.length === 0 ? (
            <div className="py-10 text-center">
              <Package className="mx-auto mb-3 h-8 w-8 text-[#C5A059]/60" />
              <p className="font-editorial text-xl text-[#2B2B2B]">
                Nenhum pedido realizado ainda
              </p>
              <p className="mt-1 text-xs text-[#6E6E6E]">
                Seus pedidos confirmados no checkout aparecerão aqui para acompanhamento.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {orders.map((order) => (
                <div
                  key={order.id}
                  className="rounded-[10px] border border-[#EAE6DF] bg-[#FAFAFA] p-4 text-xs"
                >
                  <div className="flex items-center justify-between border-b border-[#EAE6DF] pb-2">
                    <span className="font-semibold text-[#2B2B2B]">
                      Pedido #{order.id}
                    </span>
                    <span className="rounded-full bg-[#C5A059]/18 px-2.5 py-0.5 text-[10px] font-semibold text-[#2B2B2B]">
                      {order.status}
                    </span>
                  </div>
                  <div className="mt-2 flex items-center justify-between text-[#6E6E6E]">
                    <span>
                      {order.date} • {order.items.length}{' '}
                      {order.items.length === 1 ? 'peça' : 'peças'} (
                      {PAYMENT_METHOD_LABELS[order.paymentMethod] ?? order.paymentMethod})
                    </span>
                    <strong className="text-sm text-[#2B2B2B]">
                      {formatBRL(order.total)}
                    </strong>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
