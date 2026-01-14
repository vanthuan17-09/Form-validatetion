function Validator(options) {
    var formElement = document.querySelector(options.form);
    if (formElement) {
        options.rules.forEach(function (rule) {
            var inputElement = formElement.querySelector(rule.selector)
            if(inputElement) {
                inputElement.onblur = function(){
                    //value: inputElement.value
                    //test func: rule.test
                    var erorMessage = rule.test(inputElement.value);
                    if (erorMessage) {

                    }
                }
            }
        });
    }
}

//dinh nghia rules
//nguyen tac cua cac rules:
// 1.Khi co loi thi tra ra cac message loi
// 2.Khi hop le thi khong tra ra cai gi ca(undifined)
Validator.isRequied = function(selector) {
    return {
        selector: selector,
        test: function(value) {
            return value.trim() ? undefined : 'Vui long nhap truong nay'
        }
    }
}

Validator.isEmail = function(selector) {
    return {
        selector: selector,
        test: function() {

        }
    }
}

Validator({
    form: '#form-1',
    rules: [
        Validator.isRequied('#fullname'),
        Validator.isEmail('#email'),
    ]

})

//26.38p