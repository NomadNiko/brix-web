"use client";

import { Button } from "@/components/ui/button";
import {
  useForm,
  FormProvider,
  useFormState,
  useFieldArray,
  useWatch,
} from "react-hook-form";
import FormTextInput from "@/components/form/text-input/form-text-input";
import FormSelectInput from "@/components/form/select/form-select";
import FormImageUrlCropInput from "@/components/form/image-url-crop/form-image-url-crop-input";
import * as yup from "yup";
import { yupResolver } from "@hookform/resolvers/yup";
import withPageRequiredAuth from "@/services/auth/with-page-required-auth";
import { useSnackbar } from "@/hooks/use-snackbar";
import Link from "@/components/link";
import useLeavePage from "@/services/leave-page/use-leave-page";
import HTTP_CODES_ENUM from "@/services/api/types/http-codes";
import { useTranslation } from "@/services/i18n/client";
import { usePostCocktailService } from "@/services/api/services/cocktails";
import { useRouter } from "next/navigation";
import Plus from "lucide-react/dist/esm/icons/plus";
import Trash2 from "lucide-react/dist/esm/icons/trash-2";
import {
  GLASSWARE_OPTIONS,
  GlasswareOption,
} from "@/services/glassware/glassware-options";

type IngredientFormData = {
  name: string;
  type: { id: string };
  amount?: string;
  unitType?: { id: string };
  quantity?: string;
  displayNote?: string;
};

type InstructionFormData = {
  text: string;
};

type CreateCocktailFormData = {
  name: string;
  description?: string;
  category?: string;
  glassware: { id: string };
  imageUrl?: string;
  notes?: string;
  ingredients: IngredientFormData[];
  instructions: InstructionFormData[];
};

const useValidationSchema = () => {
  const { t } = useTranslation("admin-panel-cocktails-create");

  return yup.object().shape({
    name: yup
      .string()
      .required(
        t("admin-panel-cocktails-create:inputs.name.validation.required")
      ),
    description: yup.string().optional(),
    category: yup.string().optional(),
    glassware: yup
      .object()
      .shape({ id: yup.string().required() })
      .required(
        t("admin-panel-cocktails-create:inputs.glassware.validation.required")
      ),
    imageUrl: yup.string().optional(),
    notes: yup.string().optional(),
    ingredients: yup
      .array()
      .of(
        yup.object().shape({
          name: yup
            .string()
            .required(
              t(
                "admin-panel-cocktails-create:inputs.ingredients.validation.nameRequired"
              )
            ),
          type: yup.object().shape({
            id: yup.string().required(),
          }),
          amount: yup.string().optional(),
          unitType: yup
            .object()
            .shape({
              id: yup.string().optional(),
            })
            .optional(),
          quantity: yup.string().optional(),
          displayNote: yup.string().optional(),
        })
      )
      .min(
        1,
        t("admin-panel-cocktails-create:inputs.ingredients.validation.minItems")
      )
      .required(),
    instructions: yup
      .array()
      .of(
        yup.object().shape({
          text: yup
            .string()
            .required(
              t(
                "admin-panel-cocktails-create:inputs.instructions.validation.textRequired"
              )
            ),
        })
      )
      .min(
        1,
        t(
          "admin-panel-cocktails-create:inputs.instructions.validation.minItems"
        )
      )
      .required(),
  });
};

function CreateCocktailFormActions() {
  const { t } = useTranslation("admin-panel-cocktails-create");
  const { isSubmitting, isDirty } = useFormState();
  useLeavePage(isDirty);

  return (
    <Button type="submit" disabled={isSubmitting}>
      {t("admin-panel-cocktails-create:actions.submit")}
    </Button>
  );
}

function IngredientTypeField({ index }: { index: number }) {
  const ingredientType = useWatch({ name: `ingredients.${index}.type.id` });
  const { t } = useTranslation("admin-panel-cocktails-create");

  return (
    <>
      {ingredientType === "measured" && (
        <div className="grid grid-cols-2 gap-2">
          <FormTextInput<CreateCocktailFormData>
            name={`ingredients.${index}.amount`}
            label={t("admin-panel-cocktails-create:inputs.ingredients.amount")}
            type="number"
          />
          <FormSelectInput<CreateCocktailFormData, { id: string }>
            name={`ingredients.${index}.unitType`}
            label={t(
              "admin-panel-cocktails-create:inputs.ingredients.unitType"
            )}
            options={[{ id: "volume" }, { id: "weight" }]}
            keyValue="id"
            renderOption={(option) =>
              t(
                `admin-panel-cocktails-create:inputs.ingredients.unitOptions.${option.id}`
              )
            }
          />
        </div>
      )}
      {ingredientType === "garnish" && (
        <FormTextInput<CreateCocktailFormData>
          name={`ingredients.${index}.quantity`}
          label={t("admin-panel-cocktails-create:inputs.ingredients.quantity")}
        />
      )}
    </>
  );
}

function FormCreateCocktail() {
  const router = useRouter();
  const fetchPostCocktail = usePostCocktailService();
  const { t } = useTranslation("admin-panel-cocktails-create");
  const validationSchema = useValidationSchema();
  const { enqueueSnackbar } = useSnackbar();

  const methods = useForm<CreateCocktailFormData>({
    resolver: yupResolver(validationSchema) as never,
    defaultValues: {
      name: "",
      description: "",
      category: "",
      glassware: undefined as unknown as { id: string },
      imageUrl: "",
      notes: "",
      ingredients: [
        {
          name: "",
          type: { id: "measured" },
          amount: "",
          unitType: { id: "volume" },
          quantity: "",
          displayNote: "",
        },
      ],
      instructions: [{ text: "" }],
    },
  });

  const { handleSubmit, control } = methods;

  const {
    fields: ingredientFields,
    append: appendIngredient,
    remove: removeIngredient,
  } = useFieldArray({ control, name: "ingredients" });

  const {
    fields: instructionFields,
    append: appendInstruction,
    remove: removeInstruction,
  } = useFieldArray({ control, name: "instructions" });

  const onSubmit = handleSubmit(async (formData) => {
    const glasswareOption = GLASSWARE_OPTIONS.find(
      (g) => g.id === formData.glassware.id
    );
    const payload = {
      name: formData.name,
      description: formData.description || null,
      category: formData.category || null,
      glassware: glasswareOption?.label ?? formData.glassware.id,
      imageUrl: formData.imageUrl || null,
      notes: formData.notes || null,
      ingredients: formData.ingredients.map((ing) => ({
        name: ing.name,
        type: ing.type.id as "measured" | "garnish",
        ...(ing.type.id === "measured"
          ? {
              amount: ing.amount ? parseFloat(ing.amount) : 0,
              unitType: (ing.unitType?.id ?? "volume") as "volume" | "weight",
            }
          : {}),
        ...(ing.type.id === "garnish" ? { quantity: ing.quantity || "" } : {}),
        displayNote: ing.displayNote || null,
      })),
      instructions: formData.instructions.map((inst, idx) => ({
        step: idx + 1,
        text: inst.text,
      })),
    };

    const { status } = await fetchPostCocktail(payload);

    if (status === HTTP_CODES_ENUM.CREATED) {
      enqueueSnackbar(
        t("admin-panel-cocktails-create:alerts.cocktail.success"),
        { variant: "success" }
      );
      router.push("/admin-panel/cocktails");
    }
  });

  return (
    <FormProvider {...methods}>
      <div className="mx-auto w-full max-w-2xl px-4">
        <form onSubmit={onSubmit}>
          <div className="mt-6 mb-6 grid grid-cols-12 gap-4">
            <div className="col-span-12">
              <h1 className="text-xl font-semibold">
                {t("admin-panel-cocktails-create:title")}
              </h1>
            </div>

            <div className="col-span-12">
              <FormTextInput<CreateCocktailFormData>
                name="name"
                label={t("admin-panel-cocktails-create:inputs.name.label")}
                testId="cocktail-name"
              />
            </div>

            <div className="col-span-12">
              <FormTextInput<CreateCocktailFormData>
                name="description"
                label={t(
                  "admin-panel-cocktails-create:inputs.description.label"
                )}
                multiline
                minRows={2}
              />
            </div>

            <div className="col-span-6">
              <FormTextInput<CreateCocktailFormData>
                name="category"
                label={t("admin-panel-cocktails-create:inputs.category.label")}
              />
            </div>

            <div className="col-span-6">
              <FormSelectInput<CreateCocktailFormData, GlasswareOption>
                name="glassware"
                label={t("admin-panel-cocktails-create:inputs.glassware.label")}
                testId="cocktail-glassware"
                options={GLASSWARE_OPTIONS}
                keyValue="id"
                renderOption={(option) => option.label}
              />
            </div>

            <div className="col-span-12">
              <FormImageUrlCropInput<CreateCocktailFormData>
                name="imageUrl"
                label={t("admin-panel-cocktails-create:inputs.imageUrl.label")}
              />
            </div>

            {/* Ingredients */}
            <div className="col-span-12">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-medium">
                  {t("admin-panel-cocktails-create:inputs.ingredients.label")}
                </h2>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() =>
                    appendIngredient({
                      name: "",
                      type: { id: "measured" },
                      amount: "",
                      unitType: { id: "volume" },
                      quantity: "",
                      displayNote: "",
                    })
                  }
                >
                  <Plus className="mr-1 size-4" />
                  {t("admin-panel-cocktails-create:actions.addIngredient")}
                </Button>
              </div>
            </div>

            {ingredientFields.map((field, index) => (
              <div key={field.id} className="col-span-12 rounded-md border p-4">
                <div className="grid gap-3">
                  <div className="grid grid-cols-2 gap-2">
                    <FormTextInput<CreateCocktailFormData>
                      name={`ingredients.${index}.name`}
                      label={t(
                        "admin-panel-cocktails-create:inputs.ingredients.name"
                      )}
                    />
                    <FormSelectInput<CreateCocktailFormData, { id: string }>
                      name={`ingredients.${index}.type`}
                      label={t(
                        "admin-panel-cocktails-create:inputs.ingredients.type"
                      )}
                      options={[{ id: "measured" }, { id: "garnish" }]}
                      keyValue="id"
                      renderOption={(option) =>
                        t(
                          `admin-panel-cocktails-create:inputs.ingredients.typeOptions.${option.id}`
                        )
                      }
                    />
                  </div>
                  <IngredientTypeField index={index} />
                  <FormTextInput<CreateCocktailFormData>
                    name={`ingredients.${index}.displayNote`}
                    label={t(
                      "admin-panel-cocktails-create:inputs.ingredients.displayNote"
                    )}
                  />
                  {ingredientFields.length > 1 && (
                    <Button
                      type="button"
                      variant="destructive"
                      size="sm"
                      className="w-fit"
                      onClick={() => removeIngredient(index)}
                    >
                      <Trash2 className="mr-1 size-4" />
                      {t(
                        "admin-panel-cocktails-create:actions.removeIngredient"
                      )}
                    </Button>
                  )}
                </div>
              </div>
            ))}

            {/* Instructions */}
            <div className="col-span-12">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-medium">
                  {t("admin-panel-cocktails-create:inputs.instructions.label")}
                </h2>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => appendInstruction({ text: "" })}
                >
                  <Plus className="mr-1 size-4" />
                  {t("admin-panel-cocktails-create:actions.addStep")}
                </Button>
              </div>
            </div>

            {instructionFields.map((field, index) => (
              <div
                key={field.id}
                className="col-span-12 flex items-start gap-3"
              >
                <span className="mt-8 flex size-7 shrink-0 items-center justify-center rounded-full bg-muted text-sm font-medium">
                  {index + 1}
                </span>
                <div className="flex-1">
                  <FormTextInput<CreateCocktailFormData>
                    name={`instructions.${index}.text`}
                    label={`${t("admin-panel-cocktails-create:inputs.instructions.text")} ${index + 1}`}
                    multiline
                    minRows={2}
                  />
                </div>
                {instructionFields.length > 1 && (
                  <Button
                    type="button"
                    variant="destructive"
                    size="icon"
                    className="mt-7 shrink-0"
                    onClick={() => removeInstruction(index)}
                  >
                    <Trash2 className="size-4" />
                  </Button>
                )}
              </div>
            ))}

            {/* Notes */}
            <div className="col-span-12">
              <FormTextInput<CreateCocktailFormData>
                name="notes"
                label={t("admin-panel-cocktails-create:inputs.notes.label")}
                multiline
                minRows={2}
              />
            </div>

            <div className="col-span-12">
              <CreateCocktailFormActions />
              <span className="ms-2">
                <Button asChild variant="secondary">
                  <Link href="/admin-panel/cocktails">
                    {t("admin-panel-cocktails-create:actions.cancel")}
                  </Link>
                </Button>
              </span>
            </div>
          </div>
        </form>
      </div>
    </FormProvider>
  );
}

function CreateCocktail() {
  return <FormCreateCocktail />;
}

export default withPageRequiredAuth(CreateCocktail);
