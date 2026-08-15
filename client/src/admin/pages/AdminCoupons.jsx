import { useEffect, useState } from 'react';
import { getCoupons, createCoupon, deleteCoupon } from '../../api/couponApi';

const EMPTY_FORM = {
  code: '',
  discountType: 'percentage',
  discountValue: '',
  minPurchase: '',
  expiryDate: '',
  usageLimit: '',
};

const AdminCoupons = () => {
  const [coupons, setCoupons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState(EMPTY_FORM);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const fetchCoupons = async () => {
    setLoading(true);
    try {
      const res = await getCoupons();
      setCoupons(res.data);
    } catch {
      setCoupons([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCoupons();
  }, []);

  const handleChange = (field) => (e) => setForm((f) => ({ ...f, [field]: e.target.value }));

  const handleCreate = async (e) => {
    e.preventDefault();
    setError('');
    if (!form.code || !form.discountValue || !form.expiryDate) {
      setError('Code, discount value, and expiry date are required.');
      return;
    }
    setSubmitting(true);
    try {
      await createCoupon({
        code: form.code,
        discountType: form.discountType,
        discountValue: Number(form.discountValue),
        minPurchase: form.minPurchase ? Number(form.minPurchase) : 0,
        expiryDate: form.expiryDate,
        usageLimit: form.usageLimit ? Number(form.usageLimit) : null,
      });
      setForm(EMPTY_FORM);
      fetchCoupons();
    } catch (err) {
      setError(err.response?.data?.message || 'Could not create coupon.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this coupon?')) return;
    await deleteCoupon(id);
    fetchCoupons();
  };

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-xl font-semibold">Coupons</h2>
        <p className="text-sm text-gray-500">Manage discount codes</p>
      </div>

      <form onSubmit={handleCreate} className="bg-white rounded-2xl border border-gray-200 p-5 grid grid-cols-2 gap-4 sm:grid-cols-3">
        <input
          type="text"
          placeholder="Code"
          value={form.code}
          onChange={handleChange('code')}
          className="border border-gray-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-1 focus:ring-black"
        />
        <select
          value={form.discountType}
          onChange={handleChange('discountType')}
          className="border border-gray-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-1 focus:ring-black"
        >
          <option value="percentage">Percentage</option>
          <option value="fixed">Fixed</option>
        </select>
        <input
          type="number"
          placeholder="Discount value"
          value={form.discountValue}
          onChange={handleChange('discountValue')}
          className="border border-gray-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-1 focus:ring-black"
        />
        <input
          type="number"
          placeholder="Min purchase"
          value={form.minPurchase}
          onChange={handleChange('minPurchase')}
          className="border border-gray-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-1 focus:ring-black"
        />
        <input
          type="date"
          value={form.expiryDate}
          onChange={handleChange('expiryDate')}
          className="border border-gray-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-1 focus:ring-black"
        />
        <input
          type="number"
          placeholder="Usage limit (optional)"
          value={form.usageLimit}
          onChange={handleChange('usageLimit')}
          className="border border-gray-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-1 focus:ring-black"
        />
        {error && <p className="col-span-full text-sm text-red-600">{error}</p>}
        <button
          type="submit"
          disabled={submitting}
          className="col-span-full bg-black text-white text-sm font-medium px-4 py-2.5 rounded-lg hover:bg-gray-800 disabled:opacity-50"
        >
          {submitting ? 'Creating...' : 'Create Coupon'}
        </button>
      </form>

      <div className="bg-white rounded-2xl border border-gray-200 overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-gray-100 text-gray-500">
            <tr>
              <th className="p-3 font-normal">Code</th>
              <th className="p-3 font-normal">Type</th>
              <th className="p-3 font-normal">Value</th>
              <th className="p-3 font-normal">Min</th>
              <th className="p-3 font-normal">Expires</th>
              <th className="p-3 font-normal">Used</th>
              <th className="p-3 font-normal">Active</th>
              <th className="p-3 font-normal"></th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={8} className="p-4 text-center text-gray-400">
                  Loading...
                </td>
              </tr>
            ) : coupons.length === 0 ? (
              <tr>
                <td colSpan={8} className="p-4 text-center text-gray-400">
                  No coupons yet.
                </td>
              </tr>
            ) : (
              coupons.map((c) => (
                <tr key={c._id} className="border-b border-gray-50 last:border-0">
                  <td className="p-3 font-semibold">{c.code}</td>
                  <td className="p-3">{c.discountType}</td>
                  <td className="p-3">
                    {c.discountType === 'percentage' ? `${c.discountValue}%` : c.discountValue}
                  </td>
                  <td className="p-3">{c.minPurchase}</td>
                  <td className="p-3">{new Date(c.expiryDate).toLocaleDateString()}</td>
                  <td className="p-3">
                    {c.usedCount}
                    {c.usageLimit != null ? ` / ${c.usageLimit}` : ''}
                  </td>
                  <td className="p-3">{c.isActive ? 'Yes' : 'No'}</td>
                  <td className="p-3">
                    <button
                      type="button"
                      onClick={() => handleDelete(c._id)}
                      className="text-xs underline text-red-600 hover:text-red-800"
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default AdminCoupons;