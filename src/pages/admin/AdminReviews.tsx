import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api, endpoints, handleApiResponse, buildPaginationParams } from '../../config/api';
import { ReviewResponse, PageResponse } from '../../types/api';
import { usePerformanceMonitor } from '../../utils/performance';
import toast from 'react-hot-toast';

const AdminReviews: React.FC = () => {
  usePerformanceMonitor('AdminReviews');
  
  const [currentPage, setCurrentPage] = useState(0);
  const [sortBy, setSortBy] = useState('createdAt');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc');
  const [visibilityFilter, setVisibilityFilter] = useState<'ALL' | 'VISIBLE' | 'HIDDEN'>('ALL');
  const [ratingFilter, setRatingFilter] = useState<'ALL' | '5' | '4' | '3' | '2' | '1'>('ALL');
  
  const queryClient = useQueryClient();

  // Fetch reviews
  const { data: reviewsData, isLoading } = useQuery({
    queryKey: ['admin-reviews', currentPage, sortBy, sortDir, visibilityFilter, ratingFilter],
    queryFn: async (): Promise<PageResponse<ReviewResponse>> => {
      const queryParams = buildPaginationParams({
        page: currentPage,
        size: 20,
        sortBy,
        sortDir,
      });
      
      const searchParams = new URLSearchParams(queryParams);
      if (visibilityFilter !== 'ALL') {
        searchParams.set('visible', visibilityFilter === 'VISIBLE' ? 'true' : 'false');
      }
      if (ratingFilter !== 'ALL') {
        searchParams.set('rating', ratingFilter);
      }
      
      const response = await api.get(`${endpoints.admin.reviews}?${searchParams.toString()}`);
      return handleApiResponse(response);
    },
    staleTime: 2 * 60 * 1000, // 2 minutes
  });

  // Toggle review visibility mutation
  const { mutate: toggleVisibility, isPending: isToggling } = useMutation({
    mutationFn: async (reviewId: number): Promise<ReviewResponse> => {
      const response = await api.put(endpoints.admin.toggleReviewVisibility(reviewId));
      return handleApiResponse(response);
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['admin-reviews'] });
      toast.success(`Review ${data.isVisible ? 'shown' : 'hidden'} successfully`);
    },
    onError: (error: any) => {
      console.error('Failed to toggle review visibility:', error);
    },
  });

  const handleToggleVisibility = (reviewId: number, currentVisibility: boolean) => {
    const action = currentVisibility ? 'hide' : 'show';
    if (window.confirm(`Are you sure you want to ${action} this review?`)) {
      toggleVisibility(reviewId);
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('vi-VN', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  const getRatingStars = (rating: number) => {
    return '⭐'.repeat(rating) + '☆'.repeat(5 - rating);
  };

  const getRatingColor = (rating: number) => {
    if (rating >= 4) return 'text-green-600';
    if (rating >= 3) return 'text-yellow-600';
    return 'text-red-600';
  };

  const filteredReviews = reviewsData?.content || [];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Review Management</h1>
          <p className="text-gray-600 mt-1">Manage and moderate customer reviews</p>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-xl p-6 shadow-lg border border-gray-100">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {/* Visibility Filter */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Filter by Visibility
            </label>
            <select
              value={visibilityFilter}
              onChange={(e) => setVisibilityFilter(e.target.value as 'ALL' | 'VISIBLE' | 'HIDDEN')}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-mushroom-500 focus:border-transparent"
            >
              <option value="ALL">All Reviews</option>
              <option value="VISIBLE">Visible Only</option>
              <option value="HIDDEN">Hidden Only</option>
            </select>
          </div>

          {/* Rating Filter */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Filter by Rating
            </label>
            <select
              value={ratingFilter}
              onChange={(e) => setRatingFilter(e.target.value as 'ALL' | '5' | '4' | '3' | '2' | '1')}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-mushroom-500 focus:border-transparent"
            >
              <option value="ALL">All Ratings</option>
              <option value="5">⭐⭐⭐⭐⭐ (5 stars)</option>
              <option value="4">⭐⭐⭐⭐☆ (4 stars)</option>
              <option value="3">⭐⭐⭐☆☆ (3 stars)</option>
              <option value="2">⭐⭐☆☆☆ (2 stars)</option>
              <option value="1">⭐☆☆☆☆ (1 star)</option>
            </select>
          </div>

          {/* Sort */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Sort by
            </label>
            <select
              value={`${sortBy}-${sortDir}`}
              onChange={(e) => {
                const [field, direction] = e.target.value.split('-');
                setSortBy(field);
                setSortDir(direction as 'asc' | 'desc');
              }}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-mushroom-500 focus:border-transparent"
            >
              <option value="createdAt-desc">Newest First</option>
              <option value="createdAt-asc">Oldest First</option>
              <option value="rating-desc">Highest Rating</option>
              <option value="rating-asc">Lowest Rating</option>
            </select>
          </div>

          {/* Quick Actions */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Quick Actions
            </label>
            <button
              onClick={() => {
                setVisibilityFilter('ALL');
                setRatingFilter('ALL');
                setCurrentPage(0);
              }}
              className="w-full px-3 py-2 text-sm bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors"
            >
              Clear Filters
            </button>
          </div>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
        <div className="bg-white rounded-xl p-4 shadow-lg border border-gray-100">
          <div className="flex items-center">
            <div className="text-2xl mr-3">⭐</div>
            <div>
              <div className="text-2xl font-bold text-gray-900">{reviewsData?.totalElements || 0}</div>
              <div className="text-sm text-gray-600">Total Reviews</div>
            </div>
          </div>
        </div>
        
        <div className="bg-white rounded-xl p-4 shadow-lg border border-gray-100">
          <div className="flex items-center">
            <div className="text-2xl mr-3">👁️</div>
            <div>
              <div className="text-2xl font-bold text-green-600">
                {filteredReviews.filter(r => r.isVisible).length}
              </div>
              <div className="text-sm text-gray-600">Visible</div>
            </div>
          </div>
        </div>
        
        <div className="bg-white rounded-xl p-4 shadow-lg border border-gray-100">
          <div className="flex items-center">
            <div className="text-2xl mr-3">🙈</div>
            <div>
              <div className="text-2xl font-bold text-red-600">
                {filteredReviews.filter(r => !r.isVisible).length}
              </div>
              <div className="text-sm text-gray-600">Hidden</div>
            </div>
          </div>
        </div>
        
        <div className="bg-white rounded-xl p-4 shadow-lg border border-gray-100">
          <div className="flex items-center">
            <div className="text-2xl mr-3">⭐</div>
            <div>
              <div className="text-2xl font-bold text-yellow-600">
                {filteredReviews.length > 0 
                  ? (filteredReviews.reduce((sum, r) => sum + r.rating, 0) / filteredReviews.length).toFixed(1)
                  : '0.0'
                }
              </div>
              <div className="text-sm text-gray-600">Avg Rating</div>
            </div>
          </div>
        </div>
        
        <div className="bg-white rounded-xl p-4 shadow-lg border border-gray-100">
          <div className="flex items-center">
            <div className="text-2xl mr-3">🌟</div>
            <div>
              <div className="text-2xl font-bold text-purple-600">
                {filteredReviews.filter(r => r.rating === 5).length}
              </div>
              <div className="text-sm text-gray-600">5-Star Reviews</div>
            </div>
          </div>
        </div>
      </div>

      {/* Reviews Table */}
      <div className="bg-white rounded-xl shadow-lg border border-gray-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Review Details
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Guest
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Rating
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Comment
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {isLoading ? (
                Array.from({ length: 5 }).map((_, index) => (
                  <tr key={index}>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="animate-pulse space-y-2">
                        <div className="h-4 bg-gray-300 rounded w-3/4"></div>
                        <div className="h-3 bg-gray-300 rounded w-1/2"></div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="animate-pulse h-4 bg-gray-300 rounded w-24"></div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="animate-pulse h-4 bg-gray-300 rounded w-16"></div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="animate-pulse space-y-1">
                        <div className="h-3 bg-gray-300 rounded w-full"></div>
                        <div className="h-3 bg-gray-300 rounded w-3/4"></div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="animate-pulse h-6 bg-gray-300 rounded-full w-16"></div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right">
                      <div className="animate-pulse h-8 bg-gray-300 rounded w-20"></div>
                    </td>
                  </tr>
                ))
              ) : filteredReviews.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center">
                    <div className="text-gray-500">
                      <div className="text-4xl mb-4">⭐</div>
                      <div className="text-lg font-medium mb-2">No reviews found</div>
                      <div className="text-sm">Try adjusting your filters</div>
                    </div>
                  </td>
                </tr>
              ) : (
                filteredReviews.map((review) => (
                  <tr key={review.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div>
                        <div className="text-sm font-medium text-gray-900">
                          Review #{review.id}
                        </div>
                        <div className="text-sm text-gray-500">
                          Booking #{review.bookingId}
                        </div>
                        <div className="text-xs text-gray-400">
                          {formatDate(review.createdAt)}
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <div className="flex-shrink-0 h-8 w-8">
                          <div className="h-8 w-8 rounded-full bg-gradient-to-r from-mushroom-500 to-forest-500 flex items-center justify-center text-white font-bold text-sm">
                            {review.userFullName?.charAt(0).toUpperCase() || 'U'}
                          </div>
                        </div>
                        <div className="ml-3">
                          <div className="text-sm font-medium text-gray-900">
                            {review.userFullName}
                          </div>
                          <div className="text-sm text-gray-500">
                            ID: {review.userId}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <span className={`text-lg ${getRatingColor(review.rating)}`}>
                          {getRatingStars(review.rating)}
                        </span>
                        <span className="ml-2 text-sm font-medium text-gray-900">
                          {review.rating}/5
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="text-sm text-gray-900 max-w-xs">
                        {review.comment ? (
                          <div className="truncate" title={review.comment}>
                            {review.comment.length > 100 
                              ? `${review.comment.substring(0, 100)}...`
                              : review.comment
                            }
                          </div>
                        ) : (
                          <span className="text-gray-400 italic">No comment</span>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                        review.isVisible 
                          ? 'bg-green-100 text-green-800' 
                          : 'bg-red-100 text-red-800'
                      }`}>
                        {review.isVisible ? '👁️ Visible' : '🙈 Hidden'}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      <div className="flex items-center justify-end space-x-2">
                        <button
                          onClick={() => handleToggleVisibility(review.id, review.isVisible)}
                          disabled={isToggling}
                          className={`inline-flex items-center px-3 py-1 border border-transparent text-sm leading-4 font-medium rounded-md transition-colors disabled:opacity-50 ${
                            review.isVisible
                              ? 'text-red-700 bg-red-100 hover:bg-red-200'
                              : 'text-green-700 bg-green-100 hover:bg-green-200'
                          }`}
                        >
                          {review.isVisible ? '🙈 Hide' : '👁️ Show'}
                        </button>
                        <button className="inline-flex items-center px-3 py-1 border border-transparent text-sm leading-4 font-medium rounded-md text-blue-700 bg-blue-100 hover:bg-blue-200 transition-colors">
                          👁️ View Full
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {reviewsData && reviewsData.totalPages > 1 && (
          <div className="bg-white px-4 py-3 flex items-center justify-between border-t border-gray-200 sm:px-6">
            <div className="flex-1 flex justify-between sm:hidden">
              <button
                onClick={() => setCurrentPage(Math.max(0, currentPage - 1))}
                disabled={currentPage === 0}
                className="relative inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50"
              >
                Previous
              </button>
              <button
                onClick={() => setCurrentPage(Math.min(reviewsData.totalPages - 1, currentPage + 1))}
                disabled={currentPage >= reviewsData.totalPages - 1}
                className="ml-3 relative inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50"
              >
                Next
              </button>
            </div>
            <div className="hidden sm:flex-1 sm:flex sm:items-center sm:justify-between">
              <div>
                <p className="text-sm text-gray-700">
                  Showing{' '}
                  <span className="font-medium">{currentPage * 20 + 1}</span>
                  {' '}to{' '}
                  <span className="font-medium">
                    {Math.min((currentPage + 1) * 20, reviewsData.totalElements)}
                  </span>
                  {' '}of{' '}
                  <span className="font-medium">{reviewsData.totalElements}</span>
                  {' '}results
                </p>
              </div>
              <div>
                <nav className="relative z-0 inline-flex rounded-md shadow-sm -space-x-px">
                  <button
                    onClick={() => setCurrentPage(Math.max(0, currentPage - 1))}
                    disabled={currentPage === 0}
                    className="relative inline-flex items-center px-2 py-2 rounded-l-md border border-gray-300 bg-white text-sm font-medium text-gray-500 hover:bg-gray-50 disabled:opacity-50"
                  >
                    ←
                  </button>
                  {Array.from({ length: Math.min(5, reviewsData.totalPages) }, (_, i) => {
                    const pageNum = currentPage < 3 ? i : currentPage - 2 + i;
                    if (pageNum >= reviewsData.totalPages) return null;
                    return (
                      <button
                        key={pageNum}
                        onClick={() => setCurrentPage(pageNum)}
                        className={`relative inline-flex items-center px-4 py-2 border text-sm font-medium ${
                          pageNum === currentPage
                            ? 'z-10 bg-mushroom-50 border-mushroom-500 text-mushroom-600'
                            : 'bg-white border-gray-300 text-gray-500 hover:bg-gray-50'
                        }`}
                      >
                        {pageNum + 1}
                      </button>
                    );
                  })}
                  <button
                    onClick={() => setCurrentPage(Math.min(reviewsData.totalPages - 1, currentPage + 1))}
                    disabled={currentPage >= reviewsData.totalPages - 1}
                    className="relative inline-flex items-center px-2 py-2 rounded-r-md border border-gray-300 bg-white text-sm font-medium text-gray-500 hover:bg-gray-50 disabled:opacity-50"
                  >
                    →
                  </button>
                </nav>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminReviews;