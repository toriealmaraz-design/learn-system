import axios from 'axios';

/**
 * Fetch a single page of the current user's enrollments.
 * Returns { data: enrollment[], meta: paginationMeta }.
 */
export async function fetchEnrollmentsPage(page = 1, limit = 50) {
  const res = await axios.get('/enrollments', { params: { page, limit } });
  const meta = res.data?.meta || {
    totalItems: (res.data?.data || []).length,
    itemCount: (res.data?.data || []).length,
    itemsPerPage: limit,
    totalPages: 1,
    currentPage: page,
  };
  return { data: res.data?.data || [], meta };
}

export function hasMoreEnrollments(meta) {
  if (!meta) return false;
  return (meta.currentPage || 1) < (meta.totalPages || 1);
}