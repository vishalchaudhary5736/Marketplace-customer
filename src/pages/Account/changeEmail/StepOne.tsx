import { useForm } from "react-hook-form";
import { TextField } from "../../../components/TextField";
import { Button } from "../../../components/Button";
import { useSelector } from "react-redux";
import type { RootState } from "../../../app/store";

export function StepOne() {
  const {
    register,
    handleSubmit,
    formState: { errors, isLoading },
  } = useForm({ defaultValues: {} });
  const userDetail = useSelector((auth: RootState) => auth.auth.user);
  return (
    <>
      <div className="flex flex-col">
        <p>
          We'll send a code to your email. Your current email keeps working
          until it's verified
        </p>
        <form noValidate className="mt-4 flex flex-col gap-4">
          <TextField
            id="currentEmail"
            label="Current email"
            type="email"
            value={userDetail?.email}
            placeholder="john@email.com"
          />
          <TextField
            id="newEmail"
            label="New email"
            type="email"
            placeholder="you@email.com"
          />
          <TextField
            id="password"
            autoComplete="off"
            label="Current Password"
            type="password"
            value=""
            placeholder="To confirm it's you"
          />
          <div className="flex gap-4">
            <Button>Send verification code</Button>
            <Button variant="outline" className="w-1/3!">
              Cancel
            </Button>
          </div>
        </form>
      </div>
    </>
  );
}
