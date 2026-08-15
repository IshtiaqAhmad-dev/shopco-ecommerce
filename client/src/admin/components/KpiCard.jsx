const KpiCard = ({ label, value, sublabel, icon }) => {
  return (
    <div className="bg-white rounded-2xl border border-gray-200 p-5">
      <div className="w-11 h-11 rounded-xl bg-gray-100 flex items-center justify-center text-lg mb-4">
        {icon}
      </div>
      <p className="text-sm text-gray-500">{label}</p>
      <div className="flex items-end justify-between mt-1">
        <p className="text-2xl font-semibold">{value}</p>
        {sublabel && <span className="text-xs text-gray-400">{sublabel}</span>}
      </div>
    </div>
  );
};

export default KpiCard;
