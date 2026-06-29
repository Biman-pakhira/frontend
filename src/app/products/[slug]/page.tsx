import React from 'react';
import { notFound } from 'next/navigation';
import ProductDetailClient from './ProductDetailClient';

interface Props {
  params: { slug: string };
}

async function getProduct(slug: string) {
  try {
    const res = await fetch(`http://localhost:5050/api/products/slug/${slug}`, {
      next: { revalidate: 60 }
    });
    if (!res.ok) return null;
    const data = await res.json();
    return data.product;
  } catch (error) {
    return null;
  }
}

async function getRecommendations(productId: string) {
  try {
    const res = await fetch(`http://localhost:5050/api/recommendations?productId=${productId}`, {
      next: { revalidate: 300 }
    });
    if (!res.ok) return [];
    const data = await res.json();
    return data.recommendations || [];
  } catch (error) {
    return [];
  }
}

export async function generateMetadata({ params }: Props) {
  const product = await getProduct(params.slug);
  if (!product) return { title: 'Product Not Found | ImmersaShop' };
  return {
    title: `${product.name} | ImmersaShop`,
    description: product.description.substring(0, 155),
  };
}

export default async function ProductDetailPage({ params }: Props) {
  const product = await getProduct(params.slug);

  if (!product) {
    notFound();
  }

  const recommendations = await getRecommendations(product._id);

  return <ProductDetailClient product={product} recommendations={recommendations} />;
}
