import Link from "next/link";
import { prisma } from "@/lib/prisma";
import ConfirmButton from "@/components/admin/ConfirmButton.jsx";
import AdminPagination from "@/components/admin/AdminPagination.jsx";
import AdminSelect from "@/components/admin/AdminSelect.jsx";
import { COLOR_OPTIONS, ICON_OPTIONS } from "@/components/admin/selectOptions.js";
import {
  updateCategoryAction,
  deleteCategoryAction,
  createSubcategoryAction,
  updateSubcategoryAction,
  deleteSubcategoryAction
} from "../../../actions.js";

export const dynamic = "force-dynamic";

const PAGE_SIZE = 10;
const input = "a-input";
const smallInput = "a-input !h-[34px] !text-[12px]";
const label = "a-label";

const messages = {
  updated: "Category updated.",
  "sub-created": "Subcategory created.",
  "sub-updated": "Subcategory updated.",
  "sub-deleted": "Subcategory deleted."
};

export default async function EditCategoryPage({ params, searchParams }) {
  const { id } = await params;
  const query = (await searchParams) || {};
  const categoryId = parseInt(id, 10) || 0;

  const category = await prisma.category.findUnique({ where: { id: categoryId } });

  if (!category) {
    return (
      <div>
        <h1 className="text-[24px] font-bold text-[var(--text-page)] m-0">Category not found</h1>
        <Link
          href="/admin/categories"
          className="inline-block mt-4 text-[13px] text-[var(--color-link)] no-underline hover:underline"
        >
          ← Back to categories
        </Link>
      </div>
    );
  }

  const requestedPage = Math.max(1, parseInt(query.page, 10) || 1);
  const totalSubs = await prisma.subcategory.count({ where: { categoryId } });
  const totalPages = Math.max(1, Math.ceil(totalSubs / PAGE_SIZE));
  const currentPage = Math.min(requestedPage, totalPages);

  const subcategories = await prisma.subcategory.findMany({
    where: { categoryId },
    orderBy: [{ orderIndex: "asc" }, { id: "asc" }],
    skip: (currentPage - 1) * PAGE_SIZE,
    take: PAGE_SIZE
  });

  const message = messages[query.ok];

  return (
    <div>
      <div className="flex items-center justify-between mb-5">
        <div>
          <h1 className="text-[24px] font-bold text-[var(--text-page)] m-0">{category.name}</h1>
          <p className="text-[13px] text-[var(--text-page-muted)] mt-1 mb-0">
            {totalSubs} subcategories
          </p>
        </div>
        <Link
          href="/admin/categories"
          className="text-[13px] text-[var(--color-link)] no-underline hover:underline"
        >
          ← Back to categories
        </Link>
      </div>

      {message && (
        <div className="mb-4 px-4 py-2.5 rounded-lg border border-[rgba(26,127,55,0.35)] bg-[rgba(26,127,55,0.1)] text-[13px] text-[#1a7f37] dark:text-[#5ddc8b]">
          {message}
        </div>
      )}

      <section className="mb-8 rounded-lg border border-[var(--border-light)] bg-[var(--bg-page-subtle)] p-4">
        <h2 className="text-[15px] font-bold m-0 mb-3 text-[var(--text-page)]">Category details</h2>
        <form action={updateCategoryAction} className="grid grid-cols-2 md:grid-cols-6 gap-3 items-end">
          <input type="hidden" name="id" value={category.id} />
          <div className="md:col-span-2">
            <label className={label}>Name</label>
            <input name="name" defaultValue={category.name} className={input} required />
          </div>
          <div>
            <label className={label}>Slug</label>
            <input name="slug" defaultValue={category.slug} className={input} />
          </div>
          <div>
            <label className={label}>Icon</label>
            <AdminSelect
              name="icon"
              options={ICON_OPTIONS}
              defaultValue={category.icon}
              ariaLabel="Category icon"
            />
          </div>
          <div>
            <label className={label}>Color</label>
            <AdminSelect
              name="color"
              options={COLOR_OPTIONS}
              defaultValue={category.color}
              ariaLabel="Category color"
            />
          </div>
          <div>
            <label className={label}>Order</label>
            <div className="flex gap-2">
              <input name="orderIndex" type="number" defaultValue={category.orderIndex} className={input} />
              <button type="submit" className="shrink-0 a-btn a-btn-primary">
                Save
              </button>
            </div>
          </div>
        </form>
        <form action={deleteCategoryAction} className="mt-4">
          <input type="hidden" name="id" value={category.id} />
          <ConfirmButton
            message={`Delete category "${category.name}" and all its listings?`}
            className="a-btn a-btn-sm a-btn-danger"
          >
            Delete category
          </ConfirmButton>
        </form>
      </section>

      <section className="rounded-lg border border-[var(--border-light)] bg-[var(--bg-page-subtle)] p-4">
        <h2 className="text-[15px] font-bold m-0 mb-3 text-[var(--text-page)]">Subcategories</h2>

        <div className="divide-y divide-[var(--border-light)]">
          {subcategories.length === 0 && (
            <p className="text-[13px] text-[var(--text-page-muted)] py-2 m-0">
              No subcategories yet.
            </p>
          )}
          {subcategories.map((sub) => (
            <div key={sub.id} className="flex items-center gap-2 py-2">
              <form action={updateSubcategoryAction} className="flex items-center gap-2 flex-1">
                <input type="hidden" name="id" value={sub.id} />
                <input name="name" defaultValue={sub.name} className={`${smallInput} flex-1`} />
                <input name="slug" defaultValue={sub.slug} className={`${smallInput} !w-[220px]`} />
                <input
                  name="orderIndex"
                  type="number"
                  defaultValue={sub.orderIndex}
                  className={`${smallInput} !w-[80px]`}
                />
                <button type="submit" className="a-btn a-btn-sm a-btn-primary">
                  Save
                </button>
              </form>
              <form action={deleteSubcategoryAction}>
                <input type="hidden" name="id" value={sub.id} />
                <input type="hidden" name="categoryId" value={category.id} />
                <ConfirmButton
                  message={`Delete subcategory "${sub.name}"?`}
                  className="a-btn a-btn-sm a-btn-danger"
                >
                  Delete
                </ConfirmButton>
              </form>
            </div>
          ))}
        </div>

        <AdminPagination
          currentPage={currentPage}
          totalPages={totalPages}
          totalItems={totalSubs}
          pageSize={PAGE_SIZE}
          hrefForPage={(page) => `/admin/categories/${category.id}?page=${page}`}
        />

        <form
          action={createSubcategoryAction}
          className="grid grid-cols-4 gap-2 items-end mt-4 pt-4 border-t border-[var(--border-light)]"
        >
          <input type="hidden" name="categoryId" value={category.id} />
          <div>
            <label className={label}>New subcategory name</label>
            <input name="name" className={input} required />
          </div>
          <div>
            <label className={label}>Slug (optional)</label>
            <input name="slug" className={input} placeholder="auto" />
          </div>
          <div>
            <label className={label}>Order</label>
            <input name="orderIndex" type="number" defaultValue={totalSubs} className={input} />
          </div>
          <div>
            <button type="submit" className="a-btn a-btn-primary">
              Add subcategory
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}
