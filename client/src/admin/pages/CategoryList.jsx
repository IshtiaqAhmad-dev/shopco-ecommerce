import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { fetchCategories, deleteCategory } from '../api/adminApi';

const CategoryList = () => {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [confirmId, setConfirmId] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const load = useCallback(async () => {
    try {
      setLoading(true);
      const cats = await fetchCategories();
      setCategories(cats || []);
    } catch (err) {
      setError(err?.response?.data?.message || 'Failed to load categories');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const handleDelete = async (id) => {
    try {
      setDeleting(true);
      await deleteCategory(id);
      setConfirmId(null);
      load();
    } catch (err) {
      setError(err?.response?.data?.message || 'Failed to delete category');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h2 className="text-xl font-semibold">Categories</h2>
          <p className="text-sm text-gray-500">Manage your product categories</p>
        </div>
        <Link
          to="/admin/categories/new"
          className="bg-black text-white text-sm font-medium px-4 py-2.5 rounded-lg hover:bg-gray-800"
        >
          + Add Category
        </Link>
      </div>

      <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden">
        {error && <p className="text-sm text-red-600 px-4 pt-3">{error}</p>}

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-gray-500 border-b border-gray-100">
                <th className="py-3 px-4 font-normal">Name</th>
                <th className="py-3 px-4 font-normal">Slug</th>
                <th className="py-3 px-4 font-normal">Parent Category</th>
                <th className="py-3 px-4 font-normal">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading && (
                <tr>
                  <td colSpan={4} className="py-6 text-center text-gray-400">
                    Loading...
                  </td>
                </tr>
              )}
              {!loading && categories.length === 0 && (
                <tr>
                  <td colSpan={4} className="py-6 text-center text-gray-400">
                    No categories found.
                  </td>
                </tr>
              )}
              {!loading &&
                categories.map((c) => (
                  <tr key={c._id} className="border-b border-gray-50 last:border-0">
                    <td className="py-3 px-4 font-medium">{c.name}</td>
                    <td className="py-3 px-4 text-gray-600">{c.slug}</td>
                    <td className="py-3 px-4 text-gray-600">
                      {c.parentCategory?.name || '—'}
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-3">
                        <Link
                          to={`/admin/categories/${c._id}/edit`}
                          className="text-xs underline text-gray-700 hover:text-black"
                        >
                          Edit
                        </Link>
                        <button
                          onClick={() => setConfirmId(c._id)}
                          className="text-xs underline text-red-600 hover:text-red-800"
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      </div>

      {confirmId && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl p-6 w-full max-w-sm">
            <h3 className="font-semibold text-lg mb-2">Delete category?</h3>
            <p className="text-sm text-gray-500 mb-6">
              This action cannot be undone. Products using this category won't be deleted, but
              may need re-categorizing.
            </p>
            <div className="flex justify-end gap-3">
              <button
                onClick={() => setConfirmId(null)}
                className="px-4 py-2 text-sm rounded-lg border border-gray-200"
              >
                Cancel
              </button>
              <button
                onClick={() => handleDelete(confirmId)}
                disabled={deleting}
                className="px-4 py-2 text-sm rounded-lg bg-red-600 text-white disabled:opacity-50"
              >
                {deleting ? 'Deleting...' : 'Delete'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CategoryList;