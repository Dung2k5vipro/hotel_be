const DATETIME_INPUT_REGEX =
  /^(\d{4})-(\d{2})-(\d{2})[T ](\d{2}):(\d{2})(?::(\d{2}))?(?:\.\d{1,3})?(?:Z|[+-]\d{2}:\d{2})?$/;

const normalizeDateTimeInput = (value, fieldName = "Thời gian") => {
  if (value instanceof Date && !Number.isNaN(value.getTime())) {
    const year = value.getFullYear();
    const month = String(value.getMonth() + 1).padStart(2, "0");
    const day = String(value.getDate()).padStart(2, "0");
    const hour = String(value.getHours()).padStart(2, "0");
    const minute = String(value.getMinutes()).padStart(2, "0");
    const second = String(value.getSeconds()).padStart(2, "0");
    return `${year}-${month}-${day} ${hour}:${minute}:${second}`;
  }

  if (typeof value !== "string") {
    throw new Error(
      `${fieldName} phải có đủ ngày và giờ theo định dạng YYYY-MM-DDTHH:mm:ss.`,
    );
  }

  const rawValue = value.trim();
  const match = rawValue.match(DATETIME_INPUT_REGEX);
  if (!match) {
    throw new Error(
      `${fieldName} phải có đủ ngày và giờ theo định dạng YYYY-MM-DDTHH:mm:ss.`,
    );
  }

  const [, yearRaw, monthRaw, dayRaw, hourRaw, minuteRaw, secondRaw] = match;
  const second = secondRaw || "00";

  const year = Number(yearRaw);
  const month = Number(monthRaw);
  const day = Number(dayRaw);
  const hour = Number(hourRaw);
  const minute = Number(minuteRaw);
  const secondNumber = Number(second);

  const utcDate = new Date(
    Date.UTC(year, month - 1, day, hour, minute, secondNumber),
  );
  const isValidDate =
    utcDate.getUTCFullYear() === year &&
    utcDate.getUTCMonth() + 1 === month &&
    utcDate.getUTCDate() === day &&
    utcDate.getUTCHours() === hour &&
    utcDate.getUTCMinutes() === minute &&
    utcDate.getUTCSeconds() === secondNumber;

  if (!isValidDate) {
    throw new Error(`${fieldName} không hợp lệ.`);
  }

  return `${yearRaw}-${monthRaw}-${dayRaw} ${hourRaw}:${minuteRaw}:${second}`;
};

const ensureCheckoutAfterCheckin = (ngayNhanPhong, ngayTraPhong) => {
  if (ngayTraPhong <= ngayNhanPhong) {
    throw new Error("Ngày trả phòng phải sau Ngày nhận phòng.");
  }
};

module.exports = {
  DATETIME_INPUT_REGEX,
  normalizeDateTimeInput,
  ensureCheckoutAfterCheckin,
};
