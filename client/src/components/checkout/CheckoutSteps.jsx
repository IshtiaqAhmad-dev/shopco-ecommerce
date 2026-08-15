const STEPS = ['Address', 'Shipping & Payment', 'Review'];

const CheckoutSteps = ({ current }) => (
  <ol className="mb-8 flex items-center gap-2 sm:gap-4">
    {STEPS.map((label, i) => {
      const step = i + 1;
      const active = step === current;
      const done = step < current;
      return (
        <li key={label} className="flex flex-1 items-center gap-2 sm:gap-4">
          <div className="flex items-center gap-2">
            <span
              className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-semibold ${
                active || done ? 'bg-ink text-paper' : 'bg-cloud text-ink/40'
              }`}
            >
              {step}
            </span>
            <span className={`hidden text-sm font-medium sm:inline ${active ? 'text-ink' : 'text-ink/40'}`}>
              {label}
            </span>
          </div>
          {step < STEPS.length && <span className="h-px flex-1 bg-line" />}
        </li>
      );
    })}
  </ol>
);

export default CheckoutSteps;
