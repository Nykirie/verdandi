import { useState } from "react";
import { Check, ChevronLeft } from "lucide-react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { FieldError } from "../../components/FieldError";
import { Studio, studioQuery, updateContacts } from "../../api/studios";
import { Loading } from "../../components/PageStatus";
import { useNavigate } from "react-router";
import { useServerAction } from "../../lib/useServerAction";
import { ContactsForm, contactsSchema } from "../../api/schemas";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { cardClass, tickClass } from "./choiceCard";

const choiceClass = `${cardClass} justify-center font-semibold`;

export function ContactsPage() {
    const studio = useQuery(studioQuery);
    if (studio.isPending) return <Loading />;
    return <ContactsForm studio={studio.data!} />;
}

function ContactsForm({ studio }: { studio: Studio }) {
    const navigate = useNavigate();
    const queryClient = useQueryClient();
    const { error: formError, run } = useServerAction();
    const {
        register,
        handleSubmit,
        setError,
        formState: { errors, isSubmitting },
    } = useForm<ContactsForm>({
        resolver: zodResolver(contactsSchema),
        defaultValues: {
            specialistName: studio.specialistName ?? "",
            phone: studio.phone ?? "",
            instagram: studio.instagram ?? "",
            address: studio.address ?? "",
            comesToClient: studio.comesToClient ?? false,
        },
    });
    const [atMyAddress, setAtMyAddress] = useState(!!studio.address);
    async function onSubmit(values: ContactsForm) {
        await run(async () => {
            const response = await updateContacts({
                ...values,
                address: atMyAddress ? values.address : "",
            });
            if (response.ok) {
                await queryClient.invalidateQueries({
                    queryKey: studioQuery.queryKey,
                });
                navigate("/", { replace: true });
            } else if (response.status === 400) {
                const body = await response.json();
                if (body.fieldErrors?.length) {
                    for (const e of body.fieldErrors) {
                        setError(e.field, { message: e.message });
                    }
                }
            } else {
                return "Could not create the studio. Try again.";
            }
        });
    }
    return (
        <main className="mx-auto flex min-h-screen w-full max-w-lg flex-col justify-center px-6 py-10">
            <p className="brand text-center text-primary">Verdandi</p>

            <div className="mt-6 rounded-3xl border border-base-200 bg-base-100 p-6 shadow-sm sm:p-8">
                <button
                    type="button"
                    className="btn -ml-2 gap-1 rounded-full btn-ghost btn-sm"
                    disabled={isSubmitting}
                    onClick={() => navigate("/onboarding/services")}
                >
                    <ChevronLeft size={16} aria-hidden />
                    Back
                </button>
                <p className="text-center text-xs font-semibold tracking-wide uppercase opacity-60">
                    Step 3 of 3
                </p>
                <h1 className="mt-1 text-center text-3xl">
                    Set up your contacts
                </h1>
                <p className="mt-2 text-center text-sm opacity-70">
                    You can change everything later.
                </p>

                <form
                    className="mt-8 flex flex-col gap-6"
                    onSubmit={handleSubmit(onSubmit)}
                    noValidate
                >
                    <label className="block text-sm">
                        <span className="mb-1 block">Your name</span>
                        <input
                            className="input w-full border-base-300"
                            {...register("specialistName")}
                        />
                    </label>
                    <FieldError message={errors.specialistName?.message} />

                    <label className="block text-sm">
                        <span className="mb-1 block">Your phone</span>
                        <input
                            className="input w-full border-base-300"
                            {...register("phone")}
                        />
                    </label>
                    <FieldError message={errors.phone?.message} />

                    <label className="block text-sm">
                        <span className="mb-1 block">Your Instagram</span>
                        <input
                            className="input w-full border-base-300"
                            {...register("instagram")}
                        />
                    </label>
                    <FieldError message={errors.instagram?.message} />

                    <fieldset>
                        <legend className="mb-2 text-sm font-semibold">
                            Where do you work?
                        </legend>
                        <div className="grid grid-cols-2 gap-3">
                            <label className="relative block">
                                <input
                                    type="checkbox"
                                    className="peer sr-only"
                                    checked={atMyAddress}
                                    onChange={(e) =>
                                        setAtMyAddress(e.target.checked)
                                    }
                                />
                                <span className={tickClass}>
                                    <Check size={10} aria-hidden />
                                </span>
                                <span className={choiceClass}>
                                    At my address
                                </span>
                            </label>
                            <label className="relative block">
                                <input
                                    type="checkbox"
                                    className="peer sr-only"
                                    {...register("comesToClient")}
                                />
                                <span className={tickClass}>
                                    <Check size={10} aria-hidden />
                                </span>
                                <span className={choiceClass}>
                                    I go to people's addresses
                                </span>
                            </label>
                        </div>
                    </fieldset>

                    {atMyAddress && (
                        <div>
                            <label className="block text-sm">
                                <span className="mb-1 block">Your address</span>
                                <input
                                    className="input w-full border-base-300"
                                    {...register("address")}
                                />
                            </label>
                            <FieldError message={errors.address?.message} />
                        </div>
                    )}

                    <FieldError message={formError} className="text-sm" />
                    <button
                        type="submit"
                        className="btn h-11 w-full rounded-full shadow-none btn-primary"
                        disabled={isSubmitting}
                    >
                        {isSubmitting && (
                            <span className="loading loading-sm loading-spinner" />
                        )}
                        {isSubmitting ? "Saving…" : "Save contacts"}
                    </button>
                    <button
                        type="button"
                        className="btn h-11 w-full rounded-full btn-ghost"
                        disabled={isSubmitting}
                        onClick={() => navigate("/", { replace: true })}
                    >
                        Skip for now
                    </button>
                </form>
            </div>
        </main>
    );
}
