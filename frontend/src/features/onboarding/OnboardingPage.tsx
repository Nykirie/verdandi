import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import {
    Navigate,
    useLocation,
    useNavigate,
    useSearchParams,
} from "react-router";
import {
    type OnboardingForm,
    type SpecialistForm,
    specialistSchema,
    type SampleServicesForm,
    type ServiceForm,
    type WorkplaceForm,
} from "../../api/schemas";
import { createStudio, studioQuery } from "../../api/studios";
import { clearDraft, useDraftState } from "../../lib/onboardingDraft";
import { useServerAction } from "../../lib/useServerAction";
import { ContactsStep } from "./ContactsStep";
import { ServicesStep } from "./ServicesStep";
import { StudioStep } from "./StudioStep";
import { WorkplaceStep } from "./WorkplaceStep";

export function OnboardingPage() {
    const navigate = useNavigate();
    const queryClient = useQueryClient();
    const { error: formError, run } = useServerAction();

    // the step is in the address, so the back button of the browser works
    const [params, setParams] = useSearchParams();
    const location = useLocation();
    const [studioData, setStudioData] = useDraftState<
        OnboardingForm | undefined
    >("studio", undefined);
    // what is typed on the first step before Next
    const [studioTyped, setStudioTyped] = useDraftState<
        OnboardingForm | undefined
    >("studioTyped", undefined);
    const [person, setPerson] = useDraftState<SpecialistForm | undefined>(
        "person",
        undefined,
    );
    const [workplace, setWorkplace] = useDraftState<WorkplaceForm | undefined>(
        "workplace",
        undefined,
    );
    // each profession has its own samples, so its own edits
    const [servicesByProfession, setServicesByProfession] = useDraftState<
        Record<string, SampleServicesForm>
    >("services", {});
    // where the page would be if it were created now
    const [slug, setSlug] = useDraftState("slug", "");

    const [nameError, setNameError] = useState<string>();
    const [phoneError, setPhoneError] = useState<string>();

    const { data: studio } = useQuery(studioQuery);

    // an address cannot jump over a step that is still empty
    const reachable = !studioData
        ? 1
        : !specialistSchema.safeParse(person).success
          ? 2
          : 4;
    const step = Math.min(Number(params.get("step")) || 1, reachable);

    function goTo(next: number) {
        setParams({ step: String(next) }, { state: { fromStep: true } });
    }

    function goBack() {
        // opened straight at this step: there is nothing of ours to go back to
        if (location.state?.fromStep) navigate(-1);
        else setParams({ step: String(step - 1) }, { replace: true });
    }

    function handleStudio(values: OnboardingForm, newSlug: string) {
        setNameError(undefined);
        setStudioData(values);
        setStudioTyped(undefined);
        setSlug(newSlug);
        goTo(2);
    }

    async function create(services: ServiceForm[]) {
        setPhoneError(undefined);
        await run(async () => {
            const response = await createStudio({
                studioName: studioData!.studioName,
                professionId: studioData!.professionId,
                services,
                contacts: {
                    ...person!,
                    address: workplace?.address ?? "",
                    comesToClient: workplace?.comesToClient ?? false,
                },
            });
            if (!response.ok) {
                const body = await response.json();
                if (body.code === "SLUG_RESERVED") {
                    setNameError("This name is not available.");
                    goTo(1);
                    return;
                }
                const phone = body.fieldErrors?.find(
                    (e: { field: string }) => e.field === "contacts.phone",
                );
                if (phone) {
                    setPhoneError(phone.message);
                    goTo(2);
                    return;
                }
                if (response.status === 409) {
                    await queryClient.invalidateQueries({
                        queryKey: studioQuery.queryKey,
                    });
                }
                return "Could not create the studio. Try again.";
            }
            await queryClient.invalidateQueries({
                queryKey: studioQuery.queryKey,
            });
            clearDraft();
            navigate("/", { replace: true });
        });
    }

    function createWithServices(values: SampleServicesForm) {
        return create(
            values.services.map(({ name, durationMin, bufferMin, price }) => ({
                name,
                durationMin,
                bufferMin,
                price,
            })),
        );
    }

    function keepServices(values: SampleServicesForm) {
        setServicesByProfession((all) => ({
            ...all,
            [studioData!.professionId]: values,
        }));
    }

    if (studio) return <Navigate to="/" replace />;
    if (step === 1 || !studioData)
        return (
            <StudioStep
                defaultValues={studioTyped ?? studioData}
                nameError={nameError}
                onType={setStudioTyped}
                onNext={handleStudio}
            />
        );
    if (step === 2 || !person)
        return (
            <ContactsStep
                defaultValues={person}
                phoneError={phoneError}
                onType={setPerson}
                onBack={(values) => {
                    setPerson(values);
                    goBack();
                }}
                onNext={(values) => {
                    setPerson(values);
                    setPhoneError(undefined);
                    goTo(3);
                }}
            />
        );
    if (step === 3)
        return (
            <WorkplaceStep
                defaultValues={workplace}
                onType={setWorkplace}
                onBack={(values) => {
                    setWorkplace(values);
                    goBack();
                }}
                onNext={(values) => {
                    setWorkplace(values);
                    goTo(4);
                }}
                onSkip={() => {
                    setWorkplace(undefined);
                    goTo(4);
                }}
            />
        );
    return (
        <ServicesStep
            key={studioData.professionId}
            professionId={studioData.professionId}
            defaultValues={servicesByProfession[studioData.professionId]}
            slug={slug}
            formError={formError}
            onType={keepServices}
            onBack={(values) => {
                keepServices(values);
                goBack();
            }}
            onCreate={createWithServices}
        />
    );
}
