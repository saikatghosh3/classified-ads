import Link from "next/link";
import { prisma } from "@/lib/prisma";
import ConfirmButton from "@/components/admin/ConfirmButton.jsx";
import AdminPagination from "@/components/admin/AdminPagination.jsx";
import AdminSelect from "@/components/admin/AdminSelect.jsx";
import { COLOR_OPTIONS, ICON_OPTIONS } from "@/components/admin/selectOptions.js";
import { createCategoryAction, deleteCategoryAction } from "../../actions.js";

export const dynamic = "force-dynamic";

const PAGE_SIZE = 10;

const input = "a-input";
const label = "a-label";

function flash(ok) {
  return (
    {
      created: "Category created.",
      updated: "Category updated.",
      deleted: "Category deleted.",
      "sub-created": "Subcategory created.",
      "sub-updated": "Subcategory updated.",
      "sub-deleted": "Subcategory deleted."
    }[ok] || null
  );
}

export default async function AdminCategoriesPage({ searchParams }) {
  const params = (await searchParams) || {};
  const requestedPage = Math.max(1, parseInt(params.page, 10) || 1);

  const total = await prisma.category.count();
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const currentPage = Math.min(requestedPage, totalPages);

  const categories = await prisma.category.findMany({
    orderBy: [{ orderIndex: "asc" }, { id: "asc" }],
    skip: (currentPage - 1) * PAGE_SIZE,
    take: PAGE_SIZE,
    include: { subcategories: { orderBy: [{ orderIndex: "asc" }, { id: "asc" }] } }
  });

  const message = flash(params.ok);

  return (
    <div>
      <h1 className="text-[24px] font-bold text-[var(--text-page)] m-0 mb-1">Categories</h1>
      <p className="text-[13px] text-[var(--text-page-muted)] mt-0 mb-5">
        Add categories and subcategories. They appear on the site immediately.
      </p>

      {message && (
        <div className="mb-4 px-4 py-2.5 rounded-lg border border-[rgba(26,127,55,0.35)] bg-[rgba(26,127,55,0.1)] text-[13px] text-[#1a7f37] dark:text-[#5ddc8b]">
          {message}
        </div>
      )}

      <section className="mb-8 rounded-lg border border-[var(--border-light)] bg-[var(--bg-page-subtle)] p-4">
        <h2 className="text-[15px] font-bold m-0 mb-3 text-[var(--text-page)]">New category</h2>
        <form action={createCategoryAction} className="grid grid-cols-2 md:grid-cols-6 gap-3 items-end">
          <div className="md:col-span-2">
            <label className={label}>Name</label>
            <input name="name" className={input} required />
          </div>
          <div>
            <label className={label}>Slug (optional)</label>
            <input name="slug" className={input} placeholder="auto" />
          </div>
          <div>
            <label className={label}>Icon</label>
            <AdminSelect name="icon" options={ICON_OPTIONS} defaultValue="car" ariaLabel="Category icon" />
          </div>
          <div>
            <label className={label}>Color</label>
            <AdminSelect name="color" options={COLOR_OPTIONS} defaultValue="green" ariaLabel="Category color" />
          </div>
          <div>
            <label className={label}>Order</label>
            <div className="flex gap-2">
              <input name="orderIndex" type="number" defaultValue={total} className={input} />
              <button type="submit" className="shrink-0 a-btn a-btn-primary">
                Add
              </button>
            </div>
          </div>
        </form>
      </section>

      <div className="overflow-x-auto rounded-lg border border-[var(--border-light)]">
        <table className="w-full border-collapse text-[13px]">
          <thead>
            <tr className="bg-[var(--bg-page-subtle)] text-left text-[var(--text-page-muted)]">
              <th className="px-3 py-2 font-semibold">Name</th>
              <th className="px-3 py-2 font-semibold">Slug</th>
              <th className="px-3 py-2 font-semibold">Icon / Color</th>
              <th className="px-3 py-2 font-semibold">Order</th>
              <th className="px-3 py-2 font-semibold">Subcategories</th>
              <th className="px-3 py-2 font-semibold text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {categories.map((category) => (
              <tr key={category.id} className="border-t border-[var(--border-light)]">
                <td className="px-3 py-2 font-semibold text-[var(--text-page)]">{category.name}</td>
                <td className="px-3 py-2 text-[var(--text-page-muted)]">{category.slug}</td>
                <td className="px-3 py-2 text-[var(--text-page)]">
                  {category.icon} / {category.color}
                </td>
                <td className="px-3 py-2 text-[var(--text-page)]">{category.orderIndex}</td>
                <td className="px-3 py-2 text-[var(--text-page)]">{category.subcategories.length}</td>
                <td className="px-3 py-2">
                  <div className="flex gap-1 justify-end">
                    <Link
                      href={`/admin/categories/${category.id}`}
                      className="px-2 py-1 rounded border border-[var(--border-light)] text-[var(--text-page)] no-underline text-[12px]"
                    >
                      Edit
                    </Link>
                    <form action={deleteCategoryAction}>
                      <input type="hidden" name="id" value={category.id} />
                      <ConfirmButton
                        message={`Delete category "${category.name}" and all its listings?`}
                        className="px-2 py-1 rounded bg-red-600 text-white text-[12px] font-semibold"
                      >
                        Delete
                      </ConfirmButton>
                    </form>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <AdminPagination
        currentPage={currentPage}
        totalPages={totalPages}
        totalItems={total}
        pageSize={PAGE_SIZE}
        hrefForPage={(page) => `/admin/categories?page=${page}`}
      />
    </div>
  );
}
