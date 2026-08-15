const FIELDS = [
  { name: 'fullName', label: 'Full Name', span: 2 },
  { name: 'phone', label: 'Phone Number', span: 2 },
  { name: 'street', label: 'Street Address', span: 2 },
  { name: 'city', label: 'City', span: 1 },
  { name: 'state', label: 'State / Province', span: 1 },
  { name: 'zip', label: 'ZIP / Postal Code', span: 1 },
  { name: 'country', label: 'Country', span: 1 },
];

// Order.shippingAddress is embedded per-order (Section 5.2) rather than
// pulled from a saved address book, so this is a plain form, not an
// address-book picker — there's no address-management UI to build here.
const AddressForm = ({ value, onChange }) => {
  const handleField = (name) => (e) => onChange({ ...value, [name]: e.target.value });

  return (
    <div className="grid grid-cols-2 gap-4">
      {FIELDS.map((field) => (
        <div key={field.name} className={field.span === 2 ? 'col-span-2' : 'col-span-2 sm:col-span-1'}>
          <label htmlFor={field.name} className="mb-1.5 block text-sm font-medium text-ink">
            {field.label}
          </label>
          <input
            id={field.name}
            type="text"
            value={value[field.name] || ''}
            onChange={handleField(field.name)}
            required={field.name !== 'state' && field.name !== 'zip'}
            className="w-full rounded-lg border border-line px-3.5 py-2.5 text-sm outline-none focus:border-ink"
          />
        </div>
      ))}
    </div>
  );
};

export default AddressForm;
