import React, { useEffect, useState } from "react";
import { images } from "./Images";
import axios from "axios";
import { apis } from "../utils/URL";
import useToastStore from "../store/toastStore";

// Must match the server: JPG, PNG, WebP or GIF, up to 10 MB. The server
// re-checks every file; this only saves a round trip.
export const IMAGE_ACCEPT = "image/jpeg,image/png,image/webp,image/gif";
const ALLOWED_TYPES = IMAGE_ACCEPT.split(",");
const MAX_BYTES = 10 * 1024 * 1024;

export const checkImageFile = (file) => {
  if (!file) return "No file selected";
  if (!ALLOWED_TYPES.includes(file.type)) {
    return "Only JPG, PNG, WebP or GIF images are allowed";
  }
  if (file.size > MAX_BYTES) return "Image must be 10 MB or smaller";
  return null;
};

const serverError = (err) =>
  err?.response?.data?.error || err?.response?.data?.message || "Image upload failed";

function ImageUpload({ img, purpose, setImage, disabled }) {
  const { setToastData } = useToastStore();
  const uploadImage = async (e) => {
    const file = e.target.files[0];
    const problem = checkImageFile(file);
    if (problem) {
      setToastData({ message: problem, color: "red" });
      e.target.value = "";
      return;
    }
    const formData = new FormData();
    formData.append("image", file);
    await axios
      .post(apis.uploadImage, formData)
      .then((res) => {
        setToastData({ message: res?.data?.message });
        setImage(res.data.image);
      })
      .catch((err) => {
        setToastData({ message: serverError(err), color: "red" });
        e.target.value = "";
      });
  };

  return (
    <div className="img-upload">
      <input
        disabled={disabled}
        className="form-control"
        type="file"
        accept={IMAGE_ACCEPT}
        required=""
        placeholder="Enter bank name"
        onChange={(e) => {
          if (e.target.files[0]) {
            // getImage(e);
            uploadImage(e);
            // setCurrentData({ ...currentData, image });
          }
        }}
      />
      <div className="update-img">
        <img src={!img ? images.imageUpload : img} className={purpose} alt="" />
      </div>
    </div>
  );
}

export default ImageUpload;

export const uploadFileToServer = async (file) => {
  const problem = checkImageFile(file);
  if (problem) throw new Error(problem);
  const formData = new FormData();
  formData.append("image", file); // Append file to FormData

  try {
    const response = await axios.post(apis.uploadImage, formData, {
      headers: {
        "Content-Type": "multipart/form-data",
        // Add authentication or other headers if required
      },
    });

    // console.log(response, "res");
    return response.data.image;
  } catch (error) {
    console.error("Error uploading file:", error);
    throw new Error(serverError(error));
  }
};
