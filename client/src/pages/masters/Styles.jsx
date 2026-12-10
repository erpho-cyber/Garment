/**
 * Style Master (BOM).
 *
 * The header is the standard master form; the BOM grid below it is the
 * material breakdown per finished piece. The Fabric line's "Qty / Pc" mirrors
 * the header's "Avg Fabric Utilization / Pc" - the server keeps the two in
 * step, and the grid shows the fabric row as read-only for that column so the
 * rule is visible rather than surprising.
 */

import { useEffect, useState } from 'react';
import { useFieldArray, useWatch } from 'react-hook-form';
import MasterPage from './MasterPage.jsx';
import { styleMaster } from '../../config/masters.jsx';
import { MasterSelect, TextInput } from '../../components/ui.jsx';
import TableWrap from '../../components/TableWrap.jsx';

const BLANK_LINE = {
  itemCategory: '',
  variant: '',
  subCategory: '',
  accessoriesItem: '',
  description: '',
  colorCode: '',
  content: '',
  gsm: '',
  count: '',
  construction: '',
  uom: '',
  qtyPerPc: '',
  wastagePct: '0',
  hsnCode: '',
};

function BomEditor({ form, editing, isNew }) {
  const { control, register, setValue, getValues } = form;
  const { fields, append, remove, replace } = useFieldArray({ control, name: 'bom' });
  const avg = useWatch({ control, name: 'avgFabricUtilizationPerPc' });
  const bom = useWatch({ control, name: 'bom' }) ?? [];
  const [loaded, setLoaded] = useState(false);

  // Seed the grid from the record being edited (or one blank fabric line).
  useEffect(() => {
    if (loaded) return;
    if (isNew) {
      replace([{ ...BLANK_LINE, itemCategory: 'Fabric', uom: 'Mtrs', qtyPerPc: avg || '' }]);
    } else {
      const lines = (editing?.bomLines ?? []).map((l) => ({
        itemCategory: l.itemCategory ?? '',
        subCategory: l.subCategory ?? '',
        accessoriesItem: l.accessoriesItem ?? '',
        description: l.description ?? '',
        colorCode: l.colorCode ?? '',
        content: l.content ?? '',
        gsm: l.gsm ?? '',
        count: l.count ?? '',
        construction: l.construction ?? '',
        variant: l.variant ?? '',
        uom: l.uom ?? '',
        qtyPerPc: String(l.qtyPerPc ?? ''),
        wastagePct: String(l.wastagePct ?? '0'),
        hsnCode: l.hsnCode ?? '',
      }));
      replace(lines.length ? lines : [{ ...BLANK_LINE, itemCategory: 'Fabric', uom: 'Mtrs' }]);
    }
    setLoaded(true);
  }, [loaded, isNew, editing, replace, avg]);

  // Keep the Fabric line's qty in step with the header average.
  useEffect(() => {
    // `avg === ''` is the field being empty, which is not a value to mirror.
    // `avg === '0'` is, and must reach the Fabric line like any other figure.
    if (!loaded || avg === undefined || avg === '') return;
    const idx = (getValues('bom') ?? []).findIndex((l) => l.itemCategory === 'Fabric');
    if (idx >= 0) setValue(`bom.${idx}.qtyPerPc`, String(avg), { shouldDirty: false });
  }, [avg, loaded, getValues, setValue]);

  return (
    <div style={{ marginTop: 18 }}>
      <div className="fieldset-title" style={{ marginBottom: 10 }}>
        Bill of Materials &mdash; per finished piece
      </div>

      <TableWrap>
        <table className="bom-table">
          <thead>
            <tr>
              <th style={{ width: 34 }}>#</th>
              <th style={{ minWidth: 130 }}>Item Category</th>
              <th style={{ minWidth: 120 }}>Sub Category</th>
              <th style={{ minWidth: 140 }}>Accessories Item</th>
              <th style={{ minWidth: 150 }}>Description</th>
              <th style={{ minWidth: 110 }}>Size / Spec</th>
              <th style={{ minWidth: 110 }}>Colour</th>
              <th style={{ minWidth: 100 }}>UOM</th>
              <th style={{ minWidth: 110 }}>HSN</th>
              <th className="actions" />
            </tr>
          </thead>
          <tbody>
            {fields.map((field, i) => {
              const isFabric = bom[i]?.itemCategory === 'Fabric';
              /*
               * The five singular categories were withdrawn from
               * L_ItemCategory - trim is recorded as Accessories plus an item
               * now - but they are still listed here on purpose. A BOM line
               * saved before that change still says "Zipper", and opening it
               * for edit must still enable the Accessories Item beside it
               * rather than greying out the one field that explains the row.
               */
              const isAccessory = ['Accessories', 'Handle', 'Zipper', 'Label', 'Button', 'Thread'].includes(
                bom[i]?.itemCategory,
              );
              return (
                <tr key={field.id}>
                  <td className="faint">{i + 1}</td>
                  <td>
                    <MasterSelect
                      listCode="ItemCategory"
                      currentValue={bom[i]?.itemCategory} value={bom[i]?.itemCategory ?? ''}
                      {...register(`bom.${i}.itemCategory`)}
                    />
                  </td>
                  <td>
                    <MasterSelect
                      listCode="FabricSubCat"
                      currentValue={bom[i]?.subCategory} value={bom[i]?.subCategory ?? ''}
                      disabled={!isFabric}
                      {...register(`bom.${i}.subCategory`)}
                    />
                  </td>
                  <td>
                    <MasterSelect
                      listCode="AccessoriesItem"
                      currentValue={bom[i]?.accessoriesItem} value={bom[i]?.accessoriesItem ?? ''}
                      disabled={!isAccessory}
                      {...register(`bom.${i}.accessoriesItem`)}
                    />
                  </td>
                  <td>
                    {/* The buyer's own wording for the line - "In Tafeta
                        (W/HOOK)", "Organic Cotton Newar". The dropdowns above
                        classify it; this is what the sheet actually calls it. */}
                    <TextInput
                      placeholder="as the buyer's sheet names it"
                      {...register(`bom.${i}.description`)}
                    />
                  </td>
                  <td>
                    {/* 25 mm, 1.25", 5/1000 mtr - the measurement that tells
                        two otherwise identical lines apart. */}
                    <TextInput
                      placeholder='25 mm'
                      {...register(`bom.${i}.variant`)}
                    />
                  </td>
                  <td>
                    <MasterSelect
                      listCode="ColorCode"
                      currentValue={bom[i]?.colorCode} value={bom[i]?.colorCode ?? ''}
                      {...register(`bom.${i}.colorCode`)}
                    />
                  </td>
                  <td>
                    <MasterSelect listCode="UOM" currentValue={bom[i]?.uom} value={bom[i]?.uom ?? ''} {...register(`bom.${i}.uom`)} />
                  </td>
                  <td>
                    <TextInput type="text" {...register(`bom.${i}.hsnCode`)} />
                  </td>
                  <td className="actions">
                    <button
                      type="button"
                      className="btn btn-sm btn-ghost"
                      style={{ color: 'var(--danger)' }}
                      onClick={() => remove(i)}
                      disabled={fields.length === 1}
                      aria-label={`Remove line ${i + 1}`}
                    >
                      &times;
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </TableWrap>

      <div className="row" style={{ marginTop: 8 }}>
        <button type="button" className="btn btn-sm" onClick={() => append({ ...BLANK_LINE })}>
          Add BOM line
        </button>
      </div>
    </div>
  );
}

/**
 * Strips blank BOM rows and normalises the numbers before submitting.
 *
 * The BOM is read from the form rather than from `values`, because the style
 * zod schema validates the header only and strips unknown keys.
 */
function buildPayload(values, form) {
  const bom = (form.getValues('bom') ?? [])
    // A row is complete once it names a material and a unit. Qty and wastage
    // are no longer entered here: the Fabric line still carries the header
    // average (the sync effect writes it into form state), and every other
    // line goes out at zero, which requirementFor() reads as "nothing to bound
    // this by" rather than as a requirement of nothing.
    .filter((l) => l.itemCategory && l.uom)
    .map((l) => ({
      itemCategory: l.itemCategory,
      subCategory: l.subCategory || null,
      accessoriesItem: l.accessoriesItem || null,
      description: l.description || null,
      colorCode: l.colorCode || null,
      content: l.content || null,
      gsm: l.gsm || null,
      count: l.count || null,
      construction: l.construction || null,
      variant: l.variant || null,
      uom: l.uom,
      qtyPerPc: String(l.qtyPerPc || 0),
      wastagePct: String(l.wastagePct || 0),
      hsnCode: l.hsnCode || null,
    }));

  return { ...values, bom };
}

export default function Styles() {
  return (
    <MasterPage
      descriptor={styleMaster}
      renderExtraForm={(ctx) => <BomEditor key={ctx.editing?.id ?? 'new'} {...ctx} />}
      buildSubmitPayload={buildPayload}
    />
  );
}
