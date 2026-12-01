import { Link } from 'react-router-dom';
import { Scale, X } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { Dialog } from '../ui/Dialog';
import { statusLabel } from '../../utilities/format';

export function CompareDrawer() {
  const { compareIds, products, compareOpen, setCompareOpen, toggleCompare } = useApp();
  const compared = products.filter((p) => compareIds.includes(p.id));

  if (compareIds.length === 0 && !compareOpen) return null;

  return (
    <>
      {compareIds.length > 0 && !compareOpen && (
        <div className="fixed bottom-5 left-5 z-[120]">
          <button
            type="button"
            onClick={() => setCompareOpen(true)}
            className="inline-flex items-center gap-2 rounded-full bg-[#12382A] text-[#F7F4EB] border border-[#B99A56] px-4 py-2.5 text-xs font-semibold shadow-xl hover:bg-[#0F261A] transition"
          >
            <Scale className="w-4 h-4 text-[#B99A56]" aria-hidden="true" />
            Compare ({compareIds.length})
          </button>
        </div>
      )}

      <Dialog open={compareOpen} onClose={() => setCompareOpen(false)} title="Product Comparison" maxWidthClass="max-w-3xl">
        {compared.length === 0 ? (
          <p className="text-sm text-[var(--vf-muted)]">Select products from the Shop to compare formulas side by side.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm border-collapse">
              <thead>
                <tr className="border-b border-[var(--vf-border)]">
                  <th className="text-left py-2 pr-4 font-semibold">Attribute</th>
                  {compared.map((p) => (
                    <th key={p.id} className="text-left py-2 px-3 font-semibold">
                      <div className="flex items-center justify-between gap-2">
                        <span>{p.name}</span>
                        <button
                          type="button"
                          onClick={() => toggleCompare(p.id)}
                          aria-label={`Remove ${p.name} from comparison`}
                          className="p-1 rounded-full hover:bg-[#82977B]/15"
                        >
                          <X className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--vf-border)]">
                <tr>
                  <th scope="row" className="text-left py-2.5 pr-4 font-medium text-[var(--vf-muted)]">Positioning</th>
                  {compared.map((p) => <td key={p.id} className="py-2.5 px-3">{p.subtitle}</td>)}
                </tr>
                <tr>
                  <th scope="row" className="text-left py-2.5 pr-4 font-medium text-[var(--vf-muted)]">Status</th>
                  {compared.map((p) => <td key={p.id} className="py-2.5 px-3">{statusLabel(p.status)}</td>)}
                </tr>
                <tr>
                  <th scope="row" className="text-left py-2.5 pr-4 font-medium text-[var(--vf-muted)]">Ingredients Count</th>
                  {compared.map((p) => <td key={p.id} className="py-2.5 px-3">{p.ingredients.length} listed</td>)}
                </tr>
                <tr>
                  <th scope="row" className="text-left py-2.5 pr-4 font-medium text-[var(--vf-muted)]">Proposed Weight</th>
                  {compared.map((p) => <td key={p.id} className="py-2.5 px-3">{p.pouchWeightGrams}g / pouch</td>)}
                </tr>
                <tr>
                  <th scope="row" className="text-left py-2.5 pr-4 font-medium text-[var(--vf-muted)]">Action</th>
                  {compared.map((p) => (
                    <td key={p.id} className="py-2.5 px-3">
                      <Link
                        to={`/products/${p.slug}`}
                        onClick={() => setCompareOpen(false)}
                        className="text-xs font-semibold text-[#B99A56] underline"
                      >
                        View Details
                      </Link>
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>
        )}
      </Dialog>
    </>
  );
}
