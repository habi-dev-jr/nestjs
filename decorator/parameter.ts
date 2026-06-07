/**
 * 
 * @param prototype object chứa các member của class, là prototype của class 
 * @param methodName tên method chứa parameter
 * @param parameterIndex thứ tự của parameter trong danh sách (bắt đầu từ 0).
 */
function Required(prototype: any, methodName: string, parameterIndex: number) {
  console.log(`Param ${parameterIndex} of ${methodName} is required`);
}

class Api {
  getUser(@Required id: string) {}
}