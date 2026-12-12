"use client";

import { createContext, useContext, useMemo, useState } from "react";

export interface BagLineItem {
  sku: string;
  name: string;
  variantLabel: string;
  unitPriceEur: number;
  quantity: number;
  image: string;
}

interface StoreBagContextValue {
  items: BagLineItem[];
  isOpen: boolean;
  totalCount: number;
  totalEur: number;
  openBag: () => void;
  closeBag: () => void;
  addItem: (item: Omit<BagLineItem, "quantity">) => void;
  updateQty: (sku: string, delta: number) => void;
  removeItem: (sku: string) => void;
  clearBag: () => void;
}

const StoreBagContext = createContext<StoreBagContextValue | null>(null);

export function StoreBagProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<BagLineItem[]>([]);
  const [isOpen, setIsOpen] = useState(false);

  const value = useMemo<StoreBagContextValue>(() => {
    const totalCount = items.reduce((sum, i) => sum + i.quantity, 0);
    const totalEur = items.reduce((sum, i) => sum + i.unitPriceEur * i.quantity, 0);

    return {
      items,
      isOpen,
      totalCount,
      totalEur,
      openBag: () => setIsOpen(true),
      closeBag: () => setIsOpen(false),
      addItem: (item) => {
        setItems((prev) => {
          const existing = prev.find((i) => i.sku === item.sku);
          if (existing) {
            return prev.map((i) =>
              i.sku === item.sku ? { ...i, quantity: i.quantity + 1 } : i,
            );
          }
          return [...prev, { ...item, quantity: 1 }];
        });
        setIsOpen(true);
      },
      updateQty: (sku, delta) => {
        setItems((prev) =>
          prev
            .map((i) => (i.sku === sku ? { ...i, quantity: i.quantity + delta } : i))
            .filter((i) => i.quantity > 0),
        );
      },
      removeItem: (sku) => {
        setItems((prev) => prev.filter((i) => i.sku !== sku));
      },
      clearBag: () => setItems([]),
    };
  }, [items, isOpen]);

  return (
    <StoreBagContext.Provider value={value}>{children}</StoreBagContext.Provider>
  );
}

export function useStoreBagOptional(): StoreBagContextValue | null {
  return useContext(StoreBagContext);
}
