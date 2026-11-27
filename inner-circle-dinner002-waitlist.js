
/*
  INNER CIRCLE / DINNER 002
  Private invitation entry

  Works alongside the existing Inner Circle
  invitation system without replacing it.
*/

(() => {
  "use strict";

  const input = document.getElementById("code");
  const button = document.getElementById("enter");
  const errorBox = document.getElementById("err");
  const checking = document.getElementById("checking");

  const CODE_KEY = "nh_ic_dinner002_guest_code";

  let busy = false;

  if (
    !input ||
    !button ||
    !errorBox ||
    !checking ||
    typeof sb === "undefined"
  ) {
    console.warn(
      "Dinner 002: Invitation entry could not be attached."
    );
    return;
  }

  function isDinner002Code() {
    return /^IC2-/i.test(input.value.trim());
  }

  async function verifyAndContinue() {
    if (busy) return;

    const code = input.value.trim().toUpperCase();

    errorBox.style.display = "none";

    checking.style.display = "block";
    checking.textContent = "Checking private invitation…";

    button.disabled = true;
    busy = true;

    try {
      // Verify the code in Supabase.

      const { data, error } = await sb.rpc(
        "inner_circle_verify_dinner002_invite",
        {
          p_code: code
        }
      );

      if (error) {
        throw error;
      }

      if (data?.ok !== true) {
        errorBox.textContent =
          "That Dinner 002 code is not valid " +
          "or is no longer active.";

        errorBox.style.display = "block";
        return;
      }

      // Keep the code in this browser tab.
      // Never put invitation codes in URL parameters.

      sessionStorage.setItem(
        CODE_KEY,
        code
      );

      // Open the guest's private invitation.

      window.location.assign(
        "./inner-circle-rsvp.html"
      );

    } catch (error) {
      console.warn(
        "Dinner 002 verification failed:",
        error.message
      );

      errorBox.textContent =
        "We could not check the code. Please try again.";

      errorBox.style.display = "block";

    } finally {
      checking.style.display = "none";
      button.disabled = false;
      busy = false;
    }
  }

  // Handle Dinner 002 codes before the old
  // invitation button handler runs.

  button.addEventListener(
    "click",
    event => {
      if (!isDinner002Code()) return;

      event.preventDefault();
      event.stopImmediatePropagation();

      verifyAndContinue();
    },
    true
  );

  // Also support pressing Enter in the input.

  input.addEventListener(
    "keydown",
    event => {
      if (
        event.key !== "Enter" ||
        !isDinner002Code()
      ) {
        return;
      }

      event.preventDefault();
      event.stopImmediatePropagation();

      verifyAndContinue();
    },
    true
  );

})();
