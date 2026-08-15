import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { fetchCategories, createCategory, updateCategory } from '../api/adminApi';

const emptyForm = { name: '', parentCategory: '', image: '' };

const CategoryForm = () => {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();

  const [form, setForm] = useState(emptyForm);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const load = async () => {
      try {
        const cats = await fetchCategories();
        setCategories(cats || []);

        if (isEdit) {
          const current = cats.find((c) => c._id === id);
          if (current) {
            setForm({
              name: current.name || '',
              parentCategory: current.parentCategory?._id || current.parentCategory || '',
              image: current.image || '',
            });
          }
        }
      } catch (err) {
        setError(err?.response?.data?.message || 'Failed to load category data');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [id, isEdit]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!form.name) {
      setError('Category name is required.');
      return;
    }

    const payload = {
      name: form.name,
      ...(form.parentCategory && { parentCategory: form.parentCategory }),
      ...(form.image && { image: form.image }),
    };

    try {
      setSaving(true);
      if (isEdit) {
        await updateCategory(id, payload);
      } else {
        await createCategory(payload);
      }
      navigate('/admin/categories');
    } catch (err) {
      setError(err?.response?.data?.message || 'Failed to save category');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="text-sm text-gray-500">Loading...</div>;

  return (
    <div className="max-w-2xl space-y-5">
      <div>
        <h2 className="text-xl font-semibold">{isEdit ? 'Edit Category' : 'Add Category'}</h2>
        <p className="text-sm text-gray-500">
          {isEdit ? 'Update category details' : 'Create a new category for your catalog'}
        </p>
      </div>

      <form onSubmit={handleSubmit} className="bg-white rounded-2xl border border-gray-200 p-6 space-y-5">
        {error && (
          <div className="bg-red-50 text-red-700 text-sm px-4 py-2.5 rounded-lg">{error}</div>
        )}

        <div>
          <label className="block text-sm font-medium mb-1.5">Category Name</label>
          <input
            name="name"
            value={form.name}
            onChange={handleChange}
            className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-1 focus:ring-black"
            required
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-1.5">Parent Category (optional)</label>
          <select
            name="parentCategory"
            value={form.parentCategory}
            onChange={handleChange}
            className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-1 focus:ring-black"
          >
            <option value="">None (top-level category)</option>
            {categories
              .filter((c) => c._id !== id)
              .map((c) => (
                <option key={c._id} value={c._id}>
                  {c.name}
                </option>
              ))}
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium mb-1.5">Image URL (optional)</label>
          <input
            type="url"
            name="image"
            value={form.image}
            onChange={handleChange}
            placeholder="https://example.com/category-photo.jpg"
            className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-1 focus:ring-black"
          />
        </div>

        <div className="flex justify-end gap-3 pt-2">
          <button
            type="button"
            onClick={() => navigate('/admin/categories')}
            className="px-4 py-2.5 text-sm rounded-lg border border-gray-200"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={saving}
            className="px-5 py-2.5 text-sm rounded-lg bg-black text-white disabled:opacity-50"
          >
            {saving ? 'Saving...' : isEdit ? 'Save Changes' : 'Create Category'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default CategoryForm;