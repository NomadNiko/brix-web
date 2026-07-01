"use client";

import { Button } from "@/components/ui/button";
import { useForm, FormProvider, useFormState } from "react-hook-form";
import FormTextInput from "@/components/form/text-input/form-text-input";
import FormImageUrlCropInput from "@/components/form/image-url-crop/form-image-url-crop-input";
import * as yup from "yup";
import { yupResolver } from "@hookform/resolvers/yup";
import withPageRequiredAuth from "@/services/auth/with-page-required-auth";
import { useEffect } from "react";
import { useSnackbar } from "@/hooks/use-snackbar";
import Link from "@/components/link";
import useLeavePage from "@/services/leave-page/use-leave-page";
import HTTP_CODES_ENUM from "@/services/api/types/http-codes";
import { useTranslation } from "@/services/i18n/client";
import {
  useGetAnnouncementService,
  usePatchAnnouncementService,
} from "@/services/api/services/announcements";
import { useParams } from "next/navigation";

type EditAnnouncementFormData = {
  title: string;
  message: string;
  imageUrl?: string;
  date?: string;
};

const useValidationSchema = () => {
  const { t } = useTranslation("announcements");

  return yup.object().shape({
    title: yup
      .string()
      .required(t("announcements:edit.inputs.title.validation.required")),
    message: yup
      .string()
      .required(t("announcements:edit.inputs.message.validation.required")),
    imageUrl: yup.string().optional(),
    date: yup.string().optional(),
  });
};

function EditAnnouncementFormActions() {
  const { t } = useTranslation("announcements");
  const { isSubmitting, isDirty } = useFormState();
  useLeavePage(isDirty);

  return (
    <div className="fixed end-4 top-20 z-30 flex items-center gap-2 rounded-lg border bg-background/95 p-2 shadow-md backdrop-blur">
      <Button asChild variant="secondary" size="sm">
        <Link href="/admin-panel/announcements">
          {t("announcements:edit.actions.cancel")}
        </Link>
      </Button>
      <Button type="submit" size="sm" disabled={isSubmitting || !isDirty}>
        {t("announcements:edit.actions.submit")}
      </Button>
    </div>
  );
}

function FormEditAnnouncement() {
  const params = useParams<{ id: string }>();
  const announcementId = params.id;
  const fetchGet = useGetAnnouncementService();
  const fetchPatch = usePatchAnnouncementService();
  const { t } = useTranslation("announcements");
  const validationSchema = useValidationSchema();
  const { enqueueSnackbar } = useSnackbar();

  const methods = useForm<EditAnnouncementFormData>({
    resolver: yupResolver(validationSchema) as never,
    defaultValues: {
      title: "",
      message: "",
      imageUrl: "",
      date: "",
    },
  });

  const { handleSubmit, reset } = methods;

  useEffect(() => {
    const getInitialData = async () => {
      const { status, data } = await fetchGet({ id: announcementId });

      if (status === HTTP_CODES_ENUM.OK && data) {
        reset({
          title: data.title,
          message: data.message,
          imageUrl: data.imageUrl ?? "",
          date: data.date ? new Date(data.date).toISOString().slice(0, 16) : "",
        });
      }
    };

    getInitialData();
  }, [announcementId, reset, fetchGet]);

  const onSubmit = handleSubmit(async (formData) => {
    const { status } = await fetchPatch({
      id: announcementId,
      data: {
        title: formData.title,
        message: formData.message,
        imageUrl: formData.imageUrl || null,
        date: formData.date || undefined,
      },
    });

    if (status === HTTP_CODES_ENUM.OK) {
      reset(formData);
      enqueueSnackbar(t("announcements:edit.alerts.success"), {
        variant: "success",
      });
    }
  });

  return (
    <FormProvider {...methods}>
      <div className="mx-auto w-full max-w-md px-4">
        <form onSubmit={onSubmit}>
          <EditAnnouncementFormActions />
          <div className="mt-6 mb-6 grid grid-cols-12 gap-4">
            <div className="col-span-12">
              <h1 className="text-xl font-semibold">
                {t("announcements:edit.title")}
              </h1>
            </div>

            <div className="col-span-12">
              <FormTextInput<EditAnnouncementFormData>
                name="title"
                label={t("announcements:edit.inputs.title.label")}
                testId="announcement-title"
              />
            </div>

            <div className="col-span-12">
              <FormTextInput<EditAnnouncementFormData>
                name="message"
                label={t("announcements:edit.inputs.message.label")}
                multiline
                minRows={4}
                testId="announcement-message"
              />
            </div>

            <div className="col-span-12">
              <FormImageUrlCropInput<EditAnnouncementFormData>
                name="imageUrl"
                label={t("announcements:edit.inputs.imageUrl.label")}
              />
            </div>

            <div className="col-span-12">
              <FormTextInput<EditAnnouncementFormData>
                name="date"
                label={t("announcements:edit.inputs.date.label")}
                type="datetime-local"
              />
            </div>
          </div>
        </form>
      </div>
    </FormProvider>
  );
}

function EditAnnouncement() {
  return <FormEditAnnouncement />;
}

export default withPageRequiredAuth(EditAnnouncement);
