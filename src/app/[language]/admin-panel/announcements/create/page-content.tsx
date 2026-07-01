"use client";

import { Button } from "@/components/ui/button";
import { useForm, FormProvider, useFormState } from "react-hook-form";
import FormTextInput from "@/components/form/text-input/form-text-input";
import FormImageUrlCropInput from "@/components/form/image-url-crop/form-image-url-crop-input";
import * as yup from "yup";
import { yupResolver } from "@hookform/resolvers/yup";
import withPageRequiredAuth from "@/services/auth/with-page-required-auth";
import { useSnackbar } from "@/hooks/use-snackbar";
import Link from "@/components/link";
import useLeavePage from "@/services/leave-page/use-leave-page";
import HTTP_CODES_ENUM from "@/services/api/types/http-codes";
import { useTranslation } from "@/services/i18n/client";
import { usePostAnnouncementService } from "@/services/api/services/announcements";
import { useRouter } from "next/navigation";

type CreateAnnouncementFormData = {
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
      .required(t("announcements:create.inputs.title.validation.required")),
    message: yup
      .string()
      .required(t("announcements:create.inputs.message.validation.required")),
    imageUrl: yup.string().optional(),
    date: yup.string().optional(),
  });
};

function CreateAnnouncementFormActions() {
  const { t } = useTranslation("announcements");
  const { isSubmitting, isDirty } = useFormState();
  useLeavePage(isDirty);

  return (
    <Button type="submit" disabled={isSubmitting}>
      {t("announcements:create.actions.submit")}
    </Button>
  );
}

function FormCreateAnnouncement() {
  const router = useRouter();
  const fetchPost = usePostAnnouncementService();
  const { t } = useTranslation("announcements");
  const validationSchema = useValidationSchema();
  const { enqueueSnackbar } = useSnackbar();

  const methods = useForm<CreateAnnouncementFormData>({
    resolver: yupResolver(validationSchema) as never,
    defaultValues: {
      title: "",
      message: "",
      imageUrl: "",
      date: "",
    },
  });

  const { handleSubmit } = methods;

  const onSubmit = handleSubmit(async (formData) => {
    const { status } = await fetchPost({
      title: formData.title,
      message: formData.message,
      imageUrl: formData.imageUrl || null,
      date: formData.date || undefined,
    });

    if (status === HTTP_CODES_ENUM.CREATED) {
      enqueueSnackbar(t("announcements:create.alerts.success"), {
        variant: "success",
      });
      router.push("/admin-panel/announcements");
    }
  });

  return (
    <FormProvider {...methods}>
      <div className="mx-auto w-full max-w-md px-4">
        <form onSubmit={onSubmit}>
          <div className="mt-6 mb-6 grid grid-cols-12 gap-4">
            <div className="col-span-12">
              <h1 className="text-xl font-semibold">
                {t("announcements:create.title")}
              </h1>
            </div>

            <div className="col-span-12">
              <FormTextInput<CreateAnnouncementFormData>
                name="title"
                label={t("announcements:create.inputs.title.label")}
                testId="announcement-title"
              />
            </div>

            <div className="col-span-12">
              <FormTextInput<CreateAnnouncementFormData>
                name="message"
                label={t("announcements:create.inputs.message.label")}
                multiline
                minRows={4}
                testId="announcement-message"
              />
            </div>

            <div className="col-span-12">
              <FormImageUrlCropInput<CreateAnnouncementFormData>
                name="imageUrl"
                label={t("announcements:create.inputs.imageUrl.label")}
              />
            </div>

            <div className="col-span-12">
              <FormTextInput<CreateAnnouncementFormData>
                name="date"
                label={t("announcements:create.inputs.date.label")}
                type="datetime-local"
              />
            </div>

            <div className="col-span-12">
              <CreateAnnouncementFormActions />
              <span className="ms-2">
                <Button asChild variant="secondary">
                  <Link href="/admin-panel/announcements">
                    {t("announcements:create.actions.cancel")}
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

function CreateAnnouncement() {
  return <FormCreateAnnouncement />;
}

export default withPageRequiredAuth(CreateAnnouncement);
