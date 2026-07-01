"use client";

import withPageRequiredAuth from "@/services/auth/with-page-required-auth";
import { useTranslation } from "@/services/i18n/client";
import {
  PropsWithChildren,
  useCallback,
  useMemo,
  useState,
  type MouseEvent,
} from "react";
import {
  useGetCocktailsListQuery,
  cocktailsQueryKeys,
} from "./queries/queries";
import { TableVirtuoso } from "react-virtuoso";
import ArrowDown from "lucide-react/dist/esm/icons/arrow-down";
import ArrowUp from "lucide-react/dist/esm/icons/arrow-up";
import ChevronDown from "lucide-react/dist/esm/icons/chevron-down";
import ChevronsUpDown from "lucide-react/dist/esm/icons/chevrons-up-down";
import Eye from "lucide-react/dist/esm/icons/eye";
import TableComponents from "@/components/table/table-components";
import { TableCell, TableHead, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Cocktail } from "@/services/api/types/cocktail";
import Link from "@/components/link";
import useConfirmDialog from "@/components/confirm-dialog/use-confirm-dialog";
import { useDeleteCocktailService } from "@/services/api/services/cocktails";
import removeDuplicatesFromArrayObjects from "@/services/helpers/remove-duplicates-from-array-of-objects";
import { InfiniteData, useQueryClient } from "@tanstack/react-query";
import { useRouter, useSearchParams } from "next/navigation";
import { CocktailFilterType, CocktailSortType } from "./cocktail-filter-types";
import { SortEnum } from "@/services/api/types/sort-type";

type CocktailKeys = keyof Cocktail;

function TableSortCellWrapper(
  props: PropsWithChildren<{
    width?: number;
    orderBy: CocktailKeys;
    order: SortEnum;
    column: CocktailKeys;
    handleRequestSort: (
      event: MouseEvent<HTMLButtonElement>,
      property: CocktailKeys
    ) => void;
  }>
) {
  const isActive = props.orderBy === props.column;

  return (
    <TableHead style={{ width: props.width }}>
      <button
        type="button"
        onClick={(event) => props.handleRequestSort(event, props.column)}
        className="inline-flex items-center gap-1 font-medium hover:text-foreground"
      >
        {props.children}
        {isActive ? (
          props.order === SortEnum.ASC ? (
            <ArrowUp className="size-4" />
          ) : (
            <ArrowDown className="size-4" />
          )
        ) : (
          <ChevronsUpDown className="size-4 opacity-50" />
        )}
      </button>
    </TableHead>
  );
}

function Actions({ cocktail }: { cocktail: Cocktail }) {
  const { confirmDialog } = useConfirmDialog();
  const fetchCocktailDelete = useDeleteCocktailService();
  const queryClient = useQueryClient();
  const { t } = useTranslation("admin-panel-cocktails");

  const handleDelete = async () => {
    const isConfirmed = await confirmDialog({
      title: t("admin-panel-cocktails:confirm.delete.title"),
      message: t("admin-panel-cocktails:confirm.delete.message"),
    });

    if (isConfirmed) {
      const searchParams = new URLSearchParams(window.location.search);
      const searchParamsFilter = searchParams.get("filter");
      const searchParamsSort = searchParams.get("sort");

      let filter: CocktailFilterType | undefined = undefined;
      let sort: CocktailSortType | undefined = {
        order: SortEnum.DESC,
        orderBy: "name",
      };

      if (searchParamsFilter) {
        filter = JSON.parse(searchParamsFilter);
      }

      if (searchParamsSort) {
        sort = JSON.parse(searchParamsSort);
      }

      const previousData = queryClient.getQueryData<
        InfiniteData<{ nextPage: number; data: Cocktail[] }>
      >(cocktailsQueryKeys.list().sub.by({ sort, filter }).key);

      await queryClient.cancelQueries({
        queryKey: cocktailsQueryKeys.list().key,
      });

      const newData = {
        ...previousData,
        pages: previousData?.pages.map((page) => ({
          ...page,
          data: page?.data.filter((item) => item.id !== cocktail.id),
        })),
      };

      queryClient.setQueryData(
        cocktailsQueryKeys.list().sub.by({ sort, filter }).key,
        newData
      );

      await fetchCocktailDelete({ id: cocktail.id });
    }
  };

  return (
    <div className="inline-flex items-center">
      <Button asChild size="sm" variant="outline" className="rounded-e-none">
        <Link href={`/admin-panel/cocktails/view/${cocktail.id}`}>
          <Eye className="mr-1 size-3.5" />
          {t("admin-panel-cocktails:actions.view")}
        </Link>
      </Button>
      <Button asChild size="sm" className="rounded-none border-s">
        <Link href={`/admin-panel/cocktails/edit/${cocktail.id}`}>
          {t("admin-panel-cocktails:actions.edit")}
        </Link>
      </Button>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            size="sm"
            aria-label="more actions"
            className="rounded-s-none border-s border-s-primary-foreground/20 px-2"
          >
            <ChevronDown />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuItem variant="destructive" onClick={handleDelete}>
            {t("admin-panel-cocktails:actions.delete")}
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}

function Cocktails() {
  const { t } = useTranslation("admin-panel-cocktails");
  const searchParams = useSearchParams();
  const router = useRouter();
  const [{ order, orderBy }, setSort] = useState<{
    order: SortEnum;
    orderBy: CocktailKeys;
  }>(() => {
    const searchParamsSort = searchParams.get("sort");
    if (searchParamsSort) {
      return JSON.parse(searchParamsSort);
    }
    return { order: SortEnum.ASC, orderBy: "name" };
  });

  const handleRequestSort = (
    event: MouseEvent<HTMLButtonElement>,
    property: CocktailKeys
  ) => {
    const isAsc = orderBy === property && order === SortEnum.ASC;
    const searchParams = new URLSearchParams(window.location.search);
    const newOrder = isAsc ? SortEnum.DESC : SortEnum.ASC;
    const newOrderBy = property;
    searchParams.set(
      "sort",
      JSON.stringify({ order: newOrder, orderBy: newOrderBy })
    );
    setSort({
      order: newOrder,
      orderBy: newOrderBy,
    });
    router.push(window.location.pathname + "?" + searchParams.toString());
  };

  const filter = useMemo(() => {
    const searchParamsFilter = searchParams.get("filter");
    if (searchParamsFilter) {
      return JSON.parse(searchParamsFilter) as CocktailFilterType;
    }
    return undefined;
  }, [searchParams]);

  const { data, hasNextPage, isFetchingNextPage, fetchNextPage } =
    useGetCocktailsListQuery({ filter, sort: { order, orderBy } });

  const handleScroll = useCallback(() => {
    if (!hasNextPage || isFetchingNextPage) return;
    fetchNextPage();
  }, [hasNextPage, isFetchingNextPage, fetchNextPage]);

  const result = useMemo(() => {
    const result =
      (data?.pages.flatMap((page) => page?.data) as Cocktail[]) ??
      ([] as Cocktail[]);

    return removeDuplicatesFromArrayObjects(result, "id");
  }, [data]);

  return (
    <div className="mx-auto w-full max-w-screen-xl px-4">
      <div className="flex flex-col gap-6 pt-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-3xl font-semibold">
            {t("admin-panel-cocktails:title")}
          </h3>
          <div className="flex items-center gap-2">
            <Button
              asChild
              className="bg-success text-success-foreground hover:bg-success/90"
            >
              <Link href="/admin-panel/cocktails/create">
                {t("admin-panel-cocktails:actions.create")}
              </Link>
            </Button>
          </div>
        </div>

        <div className="mb-2 overflow-x-auto overflow-y-hidden rounded-md border bg-card">
          <TableVirtuoso
            data={result}
            components={TableComponents}
            endReached={handleScroll}
            overscan={20}
            useWindowScroll
            increaseViewportBy={400}
            fixedHeaderContent={() => (
              <>
                <TableRow>
                  <TableSortCellWrapper
                    width={250}
                    orderBy={orderBy}
                    order={order}
                    column="name"
                    handleRequestSort={handleRequestSort}
                  >
                    {t("admin-panel-cocktails:table.column1")}
                  </TableSortCellWrapper>
                  <TableSortCellWrapper
                    width={150}
                    orderBy={orderBy}
                    order={order}
                    column="category"
                    handleRequestSort={handleRequestSort}
                  >
                    {t("admin-panel-cocktails:table.column2")}
                  </TableSortCellWrapper>
                  <TableHead style={{ width: 150 }}>
                    {t("admin-panel-cocktails:table.column3")}
                  </TableHead>
                  <TableHead>
                    {t("admin-panel-cocktails:table.column4")}
                  </TableHead>
                  <TableHead style={{ width: 130 }}></TableHead>
                </TableRow>
                {isFetchingNextPage && (
                  <TableRow>
                    <TableHead colSpan={5} className="p-0">
                      <div className="h-1 w-full overflow-hidden bg-primary/20">
                        <div className="animate-progress-bar h-full w-full origin-left bg-primary" />
                      </div>
                    </TableHead>
                  </TableRow>
                )}
              </>
            )}
            itemContent={(_index, cocktail) => (
              <>
                <TableCell style={{ width: 250 }} className="font-medium">
                  {cocktail?.name}
                </TableCell>
                <TableCell style={{ width: 150 }}>
                  {cocktail?.category ?? "—"}
                </TableCell>
                <TableCell style={{ width: 150 }}>
                  {cocktail?.glassware}
                </TableCell>
                <TableCell>
                  <span className="text-sm">
                    {cocktail?.ingredients?.map((ing) => ing.name).join(", ") ??
                      "—"}
                  </span>
                </TableCell>
                <TableCell style={{ width: 130 }}>
                  {!!cocktail && <Actions cocktail={cocktail} />}
                </TableCell>
              </>
            )}
          />
        </div>
      </div>
    </div>
  );
}

export default withPageRequiredAuth(Cocktails);
