const DATETIME_INPUT_REGEX =
  /^(\d{4})-(\d{2})-(\d{2})[T ](\d{2}):(\d{2})(?::(\d{2}))?(?:\.\d{1,3})?(?:Z|[+-]\d{2}:\d{2})?$/;
const NORMALIZED_DATETIME_REGEX =
  /^(\d{4})-(\d{2})-(\d{2}) (\d{2}):(\d{2}):(\d{2})$/;
const DAY_IN_MILLISECONDS = 24 * 60 * 60 * 1000;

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

const parseNormalizedDateTimeToUtcMs = (
  normalizedDateTime,
  fieldName = "Thời gian",
) => {
  const match = String(normalizedDateTime).match(NORMALIZED_DATETIME_REGEX);
  if (!match) {
    throw new Error(`${fieldName} không hợp lệ.`);
  }

  const [, yearRaw, monthRaw, dayRaw, hourRaw, minuteRaw, secondRaw] = match;
  return Date.UTC(
    Number(yearRaw),
    Number(monthRaw) - 1,
    Number(dayRaw),
    Number(hourRaw),
    Number(minuteRaw),
    Number(secondRaw),
  );
};

const calculateStayNights = (ngayNhanPhong, ngayTraPhong) => {
  const normalizedNgayNhanPhong = normalizeDateTimeInput(
    ngayNhanPhong,
    "Ngày nhận phòng",
  );
  const normalizedNgayTraPhong = normalizeDateTimeInput(
    ngayTraPhong,
    "Ngày trả phòng",
  );
  ensureCheckoutAfterCheckin(normalizedNgayNhanPhong, normalizedNgayTraPhong);

  const checkInUtcMs = parseNormalizedDateTimeToUtcMs(
    normalizedNgayNhanPhong,
    "Ngày nhận phòng",
  );
  const checkOutUtcMs = parseNormalizedDateTimeToUtcMs(
    normalizedNgayTraPhong,
    "Ngày trả phòng",
  );

  const diffMilliseconds = checkOutUtcMs - checkInUtcMs;
  const soDem = Math.ceil(diffMilliseconds / DAY_IN_MILLISECONDS);
  return Math.max(1, soDem);
};

const calculateRoomCharge = (giaMoiDem, soDem) => {
  const giaMoiDemNumber = Number(giaMoiDem);
  if (!Number.isFinite(giaMoiDemNumber) || giaMoiDemNumber < 0) {
    throw new Error("Giá mỗi đêm không hợp lệ.");
  }

  const soDemNumber = Number(soDem);
  if (!Number.isInteger(soDemNumber) || soDemNumber <= 0) {
    throw new Error("Số đêm không hợp lệ.");
  }

  return giaMoiDemNumber * soDemNumber;
};

module.exports = {
  DATETIME_INPUT_REGEX,
  normalizeDateTimeInput,
  ensureCheckoutAfterCheckin,
  calculateStayNights,
  calculateRoomCharge,
};
