/**
 * Products and Reviews Service
 */

import { request } from '@/services/api/client';
import type {
  ProductResponse,
  ProductFilterParams,
  ProductRelationshipResponse,
  ProductRelationshipType,
  ReviewResponse,
  SimilarProductResponse,
} from '@/types/product.types';
import type { PageResponse } from '@/types/api.types';

export async function fetchProducts(
  params: ProductFilterParams = {}
): Promise<PageResponse<ProductResponse>> {
  const queryParts: string[] = [];
  if (params.query?.trim()) queryParts.push(`query=${encodeURIComponent(params.query.trim())}`);
  if (params.categoryId) queryParts.push(`categoryId=${params.categoryId}`);
  if (params.subcategoryId) queryParts.push(`subcategoryId=${params.subcategoryId}`);
  if (params.brandId) queryParts.push(`brandId=${params.brandId}`);
  if (params.featured !== undefined) queryParts.push(`featured=${params.featured}`);
  if (params.minPrice !== undefined) queryParts.push(`minPrice=${params.minPrice}`);
  if (params.maxPrice !== undefined) queryParts.push(`maxPrice=${params.maxPrice}`);
  if (params.page !== undefined) queryParts.push(`page=${params.page}`);
  if (params.size !== undefined) queryParts.push(`size=${params.size}`);
  if (params.sort) queryParts.push(`sort=${encodeURIComponent(params.sort)}`);

  const addParam = (key: string, val: string | string[] | undefined) => {
    if (!val) return;
    if (Array.isArray(val)) {
      const clean = val.map((v) => String(v).trim()).filter(Boolean);
      if (clean.length > 0) {
        queryParts.push(`${encodeURIComponent(key)}=${encodeURIComponent(clean.join(','))}`);
      }
    } else if (typeof val === 'string' && val.trim()) {
      queryParts.push(`${encodeURIComponent(key)}=${encodeURIComponent(val.trim())}`);
    }
  };

  addParam('occasion', params.occasion);
  addParam('material', params.material);
  addParam('plating', params.plating);
  addParam('stoneType', params.stoneType);
  addParam('stoneColor', params.stoneColor);
  addParam('color', params.color);
  addParam('colorFinish', params.colorFinish);
  addParam('target', params.target);
  addParam('targetAudience', params.targetAudience);
  addParam('skinFriendly', params.skinFriendly);

  if (params.attributes) {
    Object.entries(params.attributes).forEach(([key, val]) => {
      addParam(key, val);
    });
  }

  const qs = queryParts.length ? `?${queryParts.join('&')}` : '';
  return request<PageResponse<ProductResponse>>(`/products${qs}`);
}

export async function fetchProductById(id: number): Promise<ProductResponse> {
  return request<ProductResponse>(`/products/${id}`);
}

export async function fetchProductBySlug(slug: string): Promise<ProductResponse> {
  return request<ProductResponse>(`/products/slug/${encodeURIComponent(slug)}`);
}

export async function fetchSimilarProducts(
  productId: number,
  params: { limit?: number; page?: number; explicitOnly?: boolean } = {}
): Promise<PageResponse<SimilarProductResponse>> {
  const query = new URLSearchParams();
  if (params.limit !== undefined) query.set('limit', String(params.limit));
  if (params.page !== undefined) query.set('page', String(params.page));
  if (params.explicitOnly !== undefined) query.set('explicitOnly', String(params.explicitOnly));
  const queryString = query.toString();
  const search = queryString ? `?${queryString}` : '';
  return request<PageResponse<SimilarProductResponse>>(`/products/${productId}/similar${search}`);
}

export async function fetchAdminProductRelationships(
  productId: number
): Promise<ProductRelationshipResponse[]> {
  return request<ProductRelationshipResponse[]>(`/admin/products/${productId}/relationships`);
}

export async function createAdminProductRelationship(
  productId: number,
  payload: {
    relatedProductId: number;
    relationshipType: ProductRelationshipType;
    displayOrder: number;
  }
): Promise<ProductRelationshipResponse> {
  return request<ProductRelationshipResponse>(`/admin/products/${productId}/relationships`, {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function deleteAdminProductRelationship(
  productId: number,
  relatedProductId: number
): Promise<void> {
  await request<unknown>(`/admin/products/${productId}/relationships/${relatedProductId}`, {
    method: 'DELETE',
  });
}

export async function fetchProductReviews(
  productId: number
): Promise<PageResponse<ReviewResponse>> {
  return request<PageResponse<ReviewResponse>>(`/products/${productId}/reviews`);
}

export async function submitProductReview(
  productId: number,
  review: { rating: number; title?: string; comment: string; orderId?: number }
): Promise<ReviewResponse> {
  return request<ReviewResponse>(`/products/${productId}/reviews`, {
    method: 'POST',
    body: JSON.stringify(review),
  });
}
