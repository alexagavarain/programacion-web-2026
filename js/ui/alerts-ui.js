// ALERTS (SWEETALERT2)
import Swal from "https://cdn.jsdelivr.net/npm/sweetalert2@11/dist/sweetalert2.esm.all.js";

export function successAlert(message) {
  return Swal.fire({
    toast: true,
    position: "top",
    icon: "success",
    iconColor: "#4aa36a",
    title: message,
    showConfirmButton: false,
    timer: 2500,
    timerProgressBar: false,
    showClass: {
      popup: "swal2-noanimation",
      backdrop: "swal2-noanimation"
    },
    hideClass: {
      popup: ""
    },
    customClass: {
      popup: "!flex !items-center !rounded-xl !px-4 !py-2.5 !shadow-md !border !border-gray-200 !bg-white !text-sm",
      icon: "!w-5 !h-5 !m-0 !text-[10px]",
      title: "!text-gray-800 !font-medium !text-sm !m-0 !pl-2"
    }
  });
}

export function errorAlert(title, message) {
  return Swal.fire({
    icon: "error",
    title: title,
    text: message,
    confirmButtonColor: "#2563E1"
  });
}

export async function confirmAlert(title, text, confirmText, cancelText) {
  const result = await Swal.fire({
    title,
    text,
    icon: "warning",
    iconColor: "#d24356",
    showCancelButton: true,
    confirmButtonText: confirmText,
    cancelButtonText: cancelText,
    reverseButtons: true,
    focusCancel: true,
    confirmButtonColor: "#d24356",
    cancelButtonColor: "#F3F4F6",
    customClass: {
      popup: "rounded-2xl shadow-xl border border-gray-100 font-sans",
      title: "text-lg font-semibold text-gray-900",
      htmlContainer: "text-sm text-gray-500",
      confirmButton: "px-4 py-2.5 rounded-lg text-sm font-medium text-white shadow-sm",
      cancelButton: "px-4 py-2.5 rounded-lg text-sm font-medium !text-gray-700 hover:bg-gray-200 border border-gray-200"
    }
  });

  return result.isConfirmed;
}
